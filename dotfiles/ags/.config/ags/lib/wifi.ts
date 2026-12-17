import GLib from "gi://GLib"
import NM from "gi://NM"

// NetworkManager's own objects are used, not AstalNetwork's access points:
// after a scan Astal can hand out access points that NetworkManager already
// freed, and reading one crashes the bar.

type Device = NM.DeviceWifi
type AccessPoint = NM.AccessPoint

const TIMEOUT_SECONDS = 40
// NM.80211ApSecurityFlags.KEY_MGMT_802_1X, whose name is not valid in TypeScript
const KEY_MGMT_802_1X = 0x200
const PRIVACY = 0x1 // NM.80211ApFlags.PRIVACY

/** Why connect() failed, for the UI to explain. */
export type ConnectFailure = "needs-password" | "wrong-password" | "unavailable" | "failed"

export class ConnectError extends Error {
  readonly reason: ConnectFailure

  constructor(reason: ConnectFailure) {
    super(reason)
    this.reason = reason
  }
}

/** The network name, or "" for a hidden one. */
export function ssidOf(ap: AccessPoint) {
  const bytes = ap.get_ssid()?.toArray()
  return bytes?.length ? NM.utils_ssid_to_utf8(bytes) : ""
}

/** One access point per network name, the strongest, sorted by signal. */
export function strongestPerNetwork(device: Device) {
  const networks = new Map<string, AccessPoint>()
  for (const ap of device.get_access_points()) {
    const ssid = ssidOf(ap)
    if (!ssid) continue
    const best = networks.get(ssid)
    if (!best || ap.get_strength() > best.get_strength()) networks.set(ssid, ap)
  }
  return networks
}

export function signalIcon(strength: number) {
  const levels: [number, string][] = [[80, "excellent"], [55, "good"], [30, "ok"], [5, "weak"]]
  const level = levels.find(([minimum]) => strength >= minimum)?.[1] ?? "none"
  return `network-wireless-signal-${level}-symbolic`
}

export function requiresPassword(ap: AccessPoint) {
  return (ap.get_flags() & PRIVACY) !== 0 || ap.get_wpa_flags() !== 0 || ap.get_rsn_flags() !== 0
}

export function isEnterprise(ap: AccessPoint) {
  return ((ap.get_rsn_flags() | ap.get_wpa_flags()) & KEY_MGMT_802_1X) !== 0
}

/** Saved profiles that can connect this device to this access point. */
export function savedProfiles(device: Device, ap: AccessPoint) {
  // Not filter_connections(): GJS frees the list it returns while it is in use.
  return device.client
    .get_connections()
    .filter((profile) => device.connection_valid(profile) && ap.connection_valid(profile))
}

/** Name of the network the device is connected to, if it finished connecting. */
export function activeNetwork(device: Device) {
  if (device.get_state() !== NM.DeviceState.ACTIVATED) return null
  const ap = device.get_active_access_point()
  return ap ? ssidOf(ap) : null
}

export function scan(device: Device) {
  device.request_scan_async(null, (_, result) => {
    try {
      device.request_scan_finish(result)
    } catch {
      // NetworkManager refuses scans too close together; it scans by itself too.
    }
  })
}

export function disconnect(device: Device) {
  const active = device.get_active_connection()
  if (!active) return Promise.resolve()
  return new Promise<void>((resolve, reject) => {
    device.client.deactivate_connection_async(active, null, (_, result) => {
      try {
        device.client.deactivate_connection_finish(result)
        resolve()
      } catch (error) {
        reject(error)
      }
    })
  })
}

function activateKnown(device: Device, ap: AccessPoint, profile: NM.Connection) {
  const { client } = device
  return new Promise<NM.ActiveConnection>((resolve, reject) => {
    client.activate_connection_async(profile, device, ap.get_path(), null, (_, result) => {
      try {
        resolve(client.activate_connection_finish(result)!)
      } catch (error) {
        reject(error)
      }
    })
  })
}

// A partial profile: NetworkManager fills in what is missing, so open networks
// get no password security.
function activateNew(device: Device, ap: AccessPoint, password?: string) {
  const { client } = device
  const profile = NM.SimpleConnection.new()
  if (password) profile.add_setting(new NM.SettingWirelessSecurity({ psk: password }))

  return new Promise<NM.ActiveConnection>((resolve, reject) => {
    client.add_and_activate_connection_async(profile, device, ap.get_path(), null, (_, result) => {
      try {
        resolve(client.add_and_activate_connection_finish(result)!)
      } catch (error) {
        reject(error)
      }
    })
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

function forget(profiles: NM.RemoteConnection[]) {
  for (const profile of profiles) profile.delete_async(null, null)
}

/**
 * Connects to a network, using the saved profile when there is one.
 * A new network that fails is forgotten, so a wrong password is never saved.
 */
export async function connect(device: Device, ssid: string, password?: string) {
  // Looked up now: access points come and go while the list is open.
  const ap = strongestPerNetwork(device).get(ssid)
  if (!ap) throw new ConnectError("unavailable")

  const [profile] = savedProfiles(device, ap)
  const secured = requiresPassword(ap)
  if (!profile && secured && !password) throw new ConnectError("needs-password")

  const connection = await (profile
    ? activateKnown(device, ap, profile)
    : activateNew(device, ap, password))
  if (await waitUntilActive(connection)) return

  if (profile) throw new ConnectError("failed")
  // Profiles made by this attempt, read again: the access point may be gone.
  const current = strongestPerNetwork(device).get(ssid)
  if (current) forget(savedProfiles(device, current))
  throw new ConnectError(secured ? "wrong-password" : "failed")
}
