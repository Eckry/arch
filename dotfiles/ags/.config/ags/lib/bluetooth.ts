import AstalBluetooth from "gi://AstalBluetooth"
import { execAsync } from "ags/process"
import { logger } from "../utils/debug"

type Device = AstalBluetooth.Device

const PAIR_TIMEOUT_SECONDS = 30

export function setDiscovery(adapter: AstalBluetooth.Adapter | null, active: boolean) {
  if (!adapter?.powered || adapter.discovering === active) return
  try {
    if (active) adapter.start_discovery()
    else adapter.stop_discovery()
  } catch (error) {
    logger.warn("bluetooth discovery:", error)
  }
}

/** Connected first, then paired, then the rest. */
export function sortDevices(devices: Device[]) {
  const rank = (device: Device) => (device.connected ? 0 : device.paired ? 1 : 2)
  return [...devices].sort((a, b) => rank(a) - rank(b))
}

// AstalBluetooth's pair() blocks, freezing the bar until it ends. bluetoothctl
// also provides the agent that answers the pairing request.
async function pair(device: Device) {
  await execAsync([
    "bluetoothctl",
    "--agent=NoInputNoOutput",
    `--timeout=${PAIR_TIMEOUT_SECONDS}`,
    "pair",
    device.address,
  ])
  device.trusted = true // lets it reconnect by itself
}

function connectDevice(device: Device) {
  return new Promise<void>((resolve, reject) => {
    device.connect_device((_, result) => {
      try {
        device.connect_device_finish(result)
        resolve()
      } catch (error) {
        reject(error)
      }
    })
  })
}

function disconnectDevice(device: Device) {
  return new Promise<void>((resolve, reject) => {
    device.disconnect_device((_, result) => {
      try {
        device.disconnect_device_finish(result)
        resolve()
      } catch (error) {
        reject(error)
      }
    })
  })
}

/** Disconnects, or connects and pairs first if needed. */
export async function toggleDevice(device: Device) {
  if (device.connected) return disconnectDevice(device)
  if (!device.paired) await pair(device)
  if (!device.connected) await connectDevice(device)
}
