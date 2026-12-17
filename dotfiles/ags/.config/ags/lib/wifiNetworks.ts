import GLib from "gi://GLib"
import GObject from "gi://GObject"
import NM from "gi://NM"
import { Accessor, createState, Setter } from "ags"
import { interval } from "ags/time"
import { logger } from "../utils/debug"
import { keepOrder, sameData, sameItems } from "../utils/order"
import {
  activeNetwork,
  connect,
  ConnectError,
  ConnectFailure,
  disconnect,
  isEnterprise,
  requiresPassword,
  savedProfiles,
  scan,
  signalIcon,
  strongestPerNetwork,
} from "./wifi"

/** What is happening with a network now, or "" for nothing. */
export type NetworkStatus =
  | ""
  | "connecting"
  | "enterprise"
  | Exclude<ConnectFailure, "needs-password">

/** A plain copy of a network: rows never hold an access point that may be gone. */
export interface NetworkInfo {
  ssid: string
  icon: string
  secured: boolean
  known: boolean
  active: boolean
  status: NetworkStatus
  /** The last attempt needs a password. */
  asking: boolean
}

// Following each access point's strength would mean holding on to them, so the
// list is read again this often while it is on screen.
const REFRESH_MS = 3000

/** The networks one Wi-Fi device sees, and what is happening with each. */
export class WifiNetworks {
  readonly networks: Accessor<Map<string, NetworkInfo>>
  /** Network names in the order shown. */
  readonly order: Accessor<string[]>

  #device: NM.DeviceWifi
  #setNetworks: Setter<Map<string, NetworkInfo>>
  #setOrder: Setter<string[]>
  #statuses = new Map<string, NetworkStatus>()
  #asking = new Set<string>()
  #connecting: string | null = null
  #visible = false
  #timer: ReturnType<typeof interval> | null = null
  #refreshSource = 0
  #handlers: [GObject.Object, number][] = []

  constructor(device: NM.DeviceWifi) {
    this.#device = device
    ;[this.networks, this.#setNetworks] = createState(new Map<string, NetworkInfo>(), {
      equals: (a, b) => sameData([...a], [...b]),
    })
    ;[this.order, this.#setOrder] = createState<string[]>([], { equals: sameItems })

    const refresh = () => this.#scheduleRefresh()
    const { client } = device
    const signals = [
      "access-point-added",
      "access-point-removed",
      "notify::active-access-point",
      "notify::state",
    ]
    for (const signal of signals) this.#handlers.push([device, device.connect(signal, refresh)])
    // Saving or forgetting a network changes whether it is known.
    for (const signal of ["connection-added", "connection-removed"]) {
      this.#handlers.push([client, client.connect(signal, refresh)])
    }
    this.#refresh()
  }

  // A scan adds and removes many access points at once: refresh once for all.
  #scheduleRefresh() {
    if (this.#refreshSource) return
    this.#refreshSource = GLib.idle_add(GLib.PRIORITY_DEFAULT_IDLE, () => {
      this.#refreshSource = 0
      this.#refresh()
      return GLib.SOURCE_REMOVE
    })
  }

  #refresh() {
    const active = activeNetwork(this.#device)
    const next = new Map<string, NetworkInfo>()
    const strongest = strongestPerNetwork(this.#device)
    for (const [ssid, ap] of strongest) {
      next.set(ssid, {
        ssid,
        icon: signalIcon(ap.get_strength()),
        secured: requiresPassword(ap),
        known: savedProfiles(this.#device, ap).length > 0,
        active: ssid === active,
        status: this.#statuses.get(ssid) ?? "",
        asking: this.#asking.has(ssid),
      })
    }
    this.#setNetworks(next)

    // The connected one first, then by signal.
    const strength = (ssid: string) =>
      ssid === active ? Infinity : (strongest.get(ssid)?.get_strength() ?? 0)
    const sorted = [...next.keys()].sort((a, b) => strength(b) - strength(a))
    this.#setOrder(this.#visible ? keepOrder(this.order.peek(), sorted) : sorted)
  }

  #setStatus(ssid: string, status: NetworkStatus, asking = false) {
    if (status) this.#statuses.set(ssid, status)
    else this.#statuses.delete(ssid)
    if (asking) this.#asking.add(ssid)
    else this.#asking.delete(ssid)
    this.#refresh()
  }

  /** Scans when the list is shown, and keeps its order still while it is. */
  setVisible(visible: boolean) {
    if (this.#visible === visible) return
    this.#visible = visible
    this.#timer?.cancel()
    this.#timer = null

    if (visible) {
      // Old errors and password prompts are from a previous look.
      for (const ssid of this.#statuses.keys()) {
        if (ssid !== this.#connecting) this.#statuses.delete(ssid)
      }
      this.#asking.clear()
      this.#timer = interval(REFRESH_MS, () => this.#refresh())
      scan(this.#device)
    }
    this.#refresh()
  }

  /** Connects to a network. Ignored while another one is connecting. */
  async connect(ssid: string, password?: string) {
    if (this.#connecting) return
    const network = this.networks.peek().get(ssid)
    if (!network) return

    const ap = strongestPerNetwork(this.#device).get(ssid)
    if (ap && isEnterprise(ap)) return this.#setStatus(ssid, "enterprise")

    this.#connecting = ssid
    this.#setStatus(ssid, "connecting", network.asking)
    try {
      await connect(this.#device, ssid, password)
      this.#setStatus(ssid, "")
    } catch (error) {
      // NetworkManager's own errors are long and technical: they only go to the log.
      const reason = error instanceof ConnectError ? error.reason : "failed"
      const asking = reason === "needs-password" || reason === "wrong-password"
      if (!asking) logger.error("wifi:", error)
      this.#setStatus(ssid, reason === "needs-password" ? "" : reason, asking)
    } finally {
      this.#connecting = null
    }
  }

  disconnect() {
    disconnect(this.#device).catch((error) => logger.error("wifi disconnect:", error))
  }

  dispose() {
    this.setVisible(false)
    if (this.#refreshSource) GLib.source_remove(this.#refreshSource)
    this.#refreshSource = 0
    // Not object.disconnect(): on NetworkManager objects it disconnects the network.
    for (const [object, handler] of this.#handlers) {
      GObject.signal_handler_disconnect(object, handler)
    }
    this.#handlers = []
  }
}
