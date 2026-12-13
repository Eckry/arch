// Talks to greetd, see "man greetd-ipc". Each message is its length in four
// bytes (native order) followed by JSON.
import Gio from "gi://Gio"
import GLib from "gi://GLib"

Gio._promisify(Gio.SocketClient.prototype, "connect_async")
Gio._promisify(Gio.OutputStream.prototype, "write_all_async")
Gio._promisify(Gio.InputStream.prototype, "read_bytes_async")

const LITTLE_ENDIAN = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1

export class WrongPassword extends Error {}

class Connection {
  static async open() {
    const path = GLib.getenv("GREETD_SOCK")
    if (!path) throw new Error("GREETD_SOCK is not set")
    const stream = await new Gio.SocketClient().connect_async(
      Gio.UnixSocketAddress.new(path),
      null,
    )
    return new Connection(stream)
  }

  constructor(stream) {
    this.stream = stream
  }

  async send(message) {
    const payload = new TextEncoder().encode(JSON.stringify(message))
    const packet = new Uint8Array(4 + payload.length)
    new DataView(packet.buffer).setUint32(0, payload.length, LITTLE_ENDIAN)
    packet.set(payload, 4)
    await this.stream.outputStream.write_all_async(packet, GLib.PRIORITY_DEFAULT, null)

    const header = await this.#read(4)
    const length = new DataView(header.buffer).getUint32(0, LITTLE_ENDIAN)
    return JSON.parse(new TextDecoder().decode(await this.#read(length)))
  }

  close() {
    this.stream.close(null)
  }

  async #read(length) {
    const result = new Uint8Array(length)
    let offset = 0
    while (offset < length) {
      const bytes = await this.stream.inputStream.read_bytes_async(
        length - offset,
        GLib.PRIORITY_DEFAULT,
        null,
      )
      if (bytes.get_size() === 0) throw new Error("greetd closed the connection")
      result.set(bytes.toArray(), offset)
      offset += bytes.get_size()
    }
    return result
  }
}

function check(reply) {
  if (reply.type !== "error") return reply
  if (reply.error_type === "auth_error") throw new WrongPassword()
  throw new Error(reply.description)
}

/** Logs in and leaves the session ready: it starts when this program ends. */
export async function login({ user, password, command, env }) {
  const greetd = await Connection.open()
  try {
    let reply = check(await greetd.send({ type: "create_session", username: user }))
    while (reply.type === "auth_message") {
      // Messages that are not a question only need to be acknowledged.
      const answer = reply.auth_message_type === "secret" ? { response: password } : {}
      reply = check(await greetd.send({ type: "post_auth_message_response", ...answer }))
    }
    check(await greetd.send({ type: "start_session", cmd: command, env }))
  } catch (error) {
    // Without this, greetd refuses the next attempt.
    await greetd.send({ type: "cancel_session" }).catch(() => {})
    throw error
  } finally {
    greetd.close()
  }
}
