import AstalBluetooth from "gi://AstalBluetooth"
import { logger } from "../utils/debug"
import { pairDevice } from "./pairing"

type Device = AstalBluetooth.Device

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

async function pair(device: Device) {
  // A trusted device that isn't paired reconnects and gets rejected in a loop.
  if (device.trusted) device.trusted = false
  await pairDevice(device.address)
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
  // Connected but not paired is an unfinished pairing, so finish it.
  if (!device.paired) await pair(device)
  else if (device.connected) return disconnectDevice(device)
  if (!device.connected) await connectDevice(device)
}
