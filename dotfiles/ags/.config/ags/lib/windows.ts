import { Accessor, createState } from "ags"
import hyprland from "./hyprland"

// Plain data instead of AstalHyprland clients: nothing here can point to a
// window that was already closed.
export interface Window {
  address: string
  windowClass: string
  workspaceId: number
}

const [windows, setWindows] = createState<Window[]>([])

/** Reads the open windows, keeping the order in which they were opened. */
function refresh() {
  const open = new Map<string, Window>()
  for (const client of hyprland.clients) {
    if (!client.workspace) continue
    open.set(client.address, {
      address: client.address,
      windowClass: client.class ?? "",
      workspaceId: client.workspace.id,
    })
  }

  const known = windows.peek().map(({ address }) => address)
  const addresses = new Set([...known, ...open.keys()])
  setWindows([...addresses].flatMap((address) => open.get(address) ?? []))
}

for (const signal of ["client-added", "client-removed", "client-moved"]) {
  hyprland.connect(signal, refresh)
}
refresh()

export function windowsIn(workspaceId: number): Accessor<Window[]> {
  return windows.as((all) => all.filter((window) => window.workspaceId === workspaceId))
}
