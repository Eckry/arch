import Gio from "gi://Gio"
import GLib from "gi://GLib"

const TIMEOUT_SECONDS = 30

/** Calls `onLine` per line. AGS's subprocess() stops at invalid UTF-8, which bluetoothctl prints. */
function readLines(input: Gio.InputStream, onLine: (line: string) => void, onEnd: () => void) {
  const stream = Gio.DataInputStream.new(input)
  const decoder = new TextDecoder()

  const next = () =>
    stream.read_line_async(GLib.PRIORITY_DEFAULT, null, (_, result) => {
      let bytes: Uint8Array | null = null
      try {
        bytes = stream.read_line_finish(result)[0]
      } catch {
        // The process ended while reading.
      }
      if (!bytes) return onEnd()
      onLine(decoder.decode(bytes))
      next()
    })
  next()
}

/**
 * Pairs a Bluetooth device, and rejects if it could not.
 *
 * AstalBluetooth's pair() blocks, freezing the bar until it ends, and has no
 * agent to answer the pairing request. bluetoothctl only registers its agent in
 * interactive mode (not with `bluetoothctl pair`), so commands go through stdin.
 */
export function pairDevice(address: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const process = Gio.Subprocess.new(
      ["bluetoothctl", "--agent=NoInputNoOutput"],
      Gio.SubprocessFlags.STDIN_PIPE |
        Gio.SubprocessFlags.STDOUT_PIPE |
        Gio.SubprocessFlags.STDERR_SILENCE,
    )
    const stdin = process.get_stdin_pipe()!
    const send = (command: string) =>
      stdin.write_all(new TextEncoder().encode(`${command}\n`), null)

    let done = false
    const finish = (error?: Error) => {
      if (done) return
      done = true
      GLib.source_remove(timer)
      process.force_exit()
      if (error) reject(error)
      else resolve()
    }

    const timer = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, TIMEOUT_SECONDS, () => {
      finish(new Error("pairing timed out"))
      return GLib.SOURCE_REMOVE
    })

    readLines(
      process.get_stdout_pipe()!,
      (line) => {
        if (done) return
        if (line.includes("Agent registered")) send("default-agent")
        else if (line.includes("Default agent request successful")) send(`pair ${address}`)
        else if (/Pairing successful|is already paired/.test(line)) finish()
        else if (/Failed to|not available/.test(line)) finish(new Error(line.trim()))
      },
      () => finish(new Error("bluetoothctl exited")),
    )
  })
}
