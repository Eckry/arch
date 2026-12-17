import AstalBluetooth from "gi://AstalBluetooth"
import GLib from "gi://GLib"
import GObject from "gi://GObject"
import { createState } from "ags"
import { logger } from "../utils/debug"
import { keepOrder, sameData, sameItems } from "../utils/order"
import { setDiscovery, toggleDevice } from "./bluetooth"

type Device = AstalBluetooth.Device

/** What is happening with a device now, or "" for nothing. */
export type DeviceStatus = "" | "connecting" | "disconnecting" | "failed"

/** A plain copy of a device: rows never hold an Astal object that may be gone. */
export interface DeviceInfo {
  address: string
  name: string
  icon: string
  paired: boolean
  connected: boolean
  battery: number
  status: DeviceStatus
}

const WATCHED = ["name", "icon", "paired", "connected", "battery-percentage"]

const bluetooth = AstalBluetooth.get_default()
const tracked = new Map<string, { device: Device; handlers: number[] }>()
const statuses = new Map<string, DeviceStatus>()
const busy = new Set<string>()

const [devices, setDevices] = createState(new Map<string, DeviceInfo>(), {
  equals: (a, b) => sameData([...a], [...b]),
})
// Addresses in the order shown.
const [order, setOrder] = createState<string[]>([], { equals: sameItems })

let listVisible = false
let refreshSource = 0

const isConnected = (device: DeviceInfo) => device.paired && device.connected

/** Connected first, then paired, then the rest, each by name. */
function compare(a: DeviceInfo, b: DeviceInfo) {
  const rank = (device: DeviceInfo) => (isConnected(device) ? 0 : device.paired ? 1 : 2)
  return rank(a) - rank(b) || a.name.localeCompare(b.name)
}

function read(device: Device): DeviceInfo {
  return {
    address: device.address,
    name: device.name ?? "",
    icon: device.icon ?? "",
    paired: device.paired,
    connected: device.connected,
    battery: device.batteryPercentage,
    status: statuses.get(device.address) ?? "",
  }
}

function refresh() {
  if (refreshSource) GLib.source_remove(refreshSource)
  refreshSource = 0

  const next = new Map<string, DeviceInfo>()
  for (const { device } of tracked.values()) {
    const info = read(device)
    // Most devices found nearby are nameless beacons nobody can pick.
    if (info.name) next.set(info.address, info)
  }
  setDevices(next)

  const sorted = [...next.values()].sort(compare).map((device) => device.address)
  setOrder(listVisible ? keepOrder(order.peek(), sorted) : sorted)
}

// While scanning, devices change many times a second: refresh once for all.
function scheduleRefresh() {
  if (refreshSource) return
  refreshSource = GLib.idle_add(GLib.PRIORITY_DEFAULT_IDLE, () => {
    refreshSource = 0
    refresh()
    return GLib.SOURCE_REMOVE
  })
}

function untrack(address: string) {
  const entry = tracked.get(address)
  if (!entry) return
  for (const handler of entry.handlers) GObject.signal_handler_disconnect(entry.device, handler)
  tracked.delete(address)
  scheduleRefresh()
}

function track(device: Device) {
  untrack(device.address)
  const handlers = WATCHED.map((prop) => device.connect(`notify::${prop}`, scheduleRefresh))
  tracked.set(device.address, { device, handlers })
  scheduleRefresh()
}

bluetooth.connect("device-added", (_, device: Device) => track(device))
bluetooth.connect("device-removed", (_, device: Device) => untrack(device.address))
bluetooth.get_devices().forEach(track)

// Scanning uses battery, so it only runs while the list is on screen.
const updateDiscovery = () => setDiscovery(bluetooth.adapter, listVisible)
bluetooth.connect("notify::is-powered", updateDiscovery)

function setStatus(address: string, status: DeviceStatus) {
  if (status) statuses.set(address, status)
  else statuses.delete(address)
  refresh()
}

/** Scans while the list is shown, and keeps its order still meanwhile. */
export function setListVisible(visible: boolean) {
  if (listVisible === visible) return
  listVisible = visible
  if (visible) {
    for (const [address, status] of statuses) if (status === "failed") statuses.delete(address)
  }
  updateDiscovery()
  refresh()
}

/** Disconnects, or pairs and connects. Ignored while the device is busy. */
export async function toggle(address: string) {
  const device = tracked.get(address)?.device
  if (!device || busy.has(address)) return

  busy.add(address)
  setStatus(address, device.paired && device.connected ? "disconnecting" : "connecting")
  try {
    await toggleDevice(device)
    setStatus(address, "")
  } catch (error) {
    logger.error("bluetooth:", error)
    setStatus(address, "failed")
  } finally {
    busy.delete(address)
  }
}

export const anyConnected = devices.as((all) => [...all.values()].some(isConnected))

export { devices, order }
