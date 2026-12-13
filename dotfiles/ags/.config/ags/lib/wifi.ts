import AstalNetwork from "gi://AstalNetwork"
import GLib from "gi://GLib"
import NM from "gi://NM"

const TIMEOUT_SECONDS = 40
// NM.80211ApSecurityFlags.KEY_MGMT_802_1X, whose name is not valid in TypeScript
const KEY_MGMT_802_1X = 0x200

/** The network needs a password, or the one given is wrong. */
export class PasswordError extends Error {}

/** One access point per network name, the strongest, sorted by signal. */
export function strongestPerNetwork(accessPoints: AstalNetwork.AccessPoint[]) {
  const networks = new Map<string, AstalNetwork.AccessPoint>()
  for (const ap of accessPoints) {
    if (!ap.ssid) continue
    const best = networks.get(ap.ssid)
    if (!best || ap.strength > best.strength) networks.set(ap.ssid, ap)
  }
  return [...networks.values()].sort((a, b) => b.strength - a.strength)
}

export function isKnown(ap: AstalNetwork.AccessPoint) {
  return ap.get_connections().length > 0
}

export function isEnterprise(ap: AstalNetwork.AccessPoint) {
  return ((ap.rsnFlags | ap.wpaFlags) & KEY_MGMT_802_1X) !== 0
}

function activateKnown(wifi: AstalNetwork.Wifi, ap: AstalNetwork.AccessPoint) {
  const { client } = wifi.device
  return new Promise<NM.ActiveConnection>((resolve, reject) => {
    const [profile] = ap.get_connections()
    client.activate_connection_async(profile, wifi.device, ap.get_path(), null, (_, result) => {
      try {
        resolve(client.activate_connection_finish(result)!)
      } catch (error) {
        reject(error)
      }
    })
  })
}

// AstalNetwork's activate() always adds password security, which breaks open
// networks. NetworkManager fills in what is missing from a partial profile.
function activateNew(wifi: AstalNetwork.Wifi, ap: AstalNetwork.AccessPoint, password?: string) {
  const { client } = wifi.device
  const profile = NM.SimpleConnection.new()
  if (password) profile.add_setting(new NM.SettingWirelessSecurity({ psk: password }))

  return new Promise<NM.ActiveConnection>((resolve, reject) => {
    client.add_and_activate_connection_async(
      profile,
      wifi.device,
      ap.get_path(),
      null,
      (_, result) => {
        try {
          resolve(client.add_and_activate_connection_finish(result)!)
        } catch (error) {
          reject(error)
        }
      },
    )
  })
}

/** Resolves to whether the connection ended up active. */
function waitUntilActive(connection: NM.ActiveConnection) {
  return new Promise<boolean>((resolve) => {
    const { ACTIVATED, DEACTIVATED } = NM.ActiveConnectionState

    function finish(active: boolean) {
      connection.disconnect(handler)
      if (timeout) GLib.source_remove(timeout)
      timeout = 0
      resolve(active)
    }
    function check() {
      if (connection.state === ACTIVATED) finish(true)
      else if (connection.state === DEACTIVATED) finish(false)
    }

    let timeout = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, TIMEOUT_SECONDS, () => {
      timeout = 0
      finish(false)
      return GLib.SOURCE_REMOVE
    })
    const handler = connection.connect("notify::state", check)
    check()
  })
}

function forget(ap: AstalNetwork.AccessPoint) {
  for (const profile of ap.get_connections()) profile.delete_async(null, null)
}

/**
 * Connects to a network, using the saved profile when there is one.
 * A new network that fails is forgotten, so a wrong password is never saved.
 */
export async function connect(
  wifi: AstalNetwork.Wifi,
  ssid: string,
  password?: string,
) {
  // Looked up now: access points come and go while the list is open.
  const ap = strongestPerNetwork(wifi.accessPoints).find((network) => network.ssid === ssid)
  if (!ap) throw new Error("Red no disponible")

  const known = isKnown(ap)
  if (!known && ap.requiresPassword && !password) throw new PasswordError()

  const connection = await (known ? activateKnown(wifi, ap) : activateNew(wifi, ap, password))
  if (await waitUntilActive(connection)) return

  if (known) throw new Error("No se pudo conectar")
  forget(ap)
  if (ap.requiresPassword) throw new PasswordError("Contraseña incorrecta")
  throw new Error("No se pudo conectar")
}
