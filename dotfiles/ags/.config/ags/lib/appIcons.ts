import Gio from "gi://Gio"
import GioUnix from "gi://GioUnix"

const FALLBACK = Gio.ThemedIcon.new("application-x-executable")

let icons: Map<string, Gio.Icon> | null = null

// Installing or removing an app rebuilds the index on the next lookup.
const monitor = Gio.AppInfoMonitor.get()
monitor.connect("changed", () => (icons = null))

function buildIndex() {
  const index = new Map<string, Gio.Icon>()
  for (const app of Gio.AppInfo.get_all()) {
    const icon = app.get_icon()
    if (!icon) continue
    const id = app.get_id()?.replace(/\.desktop$/, "")
    const wmClass = (app as GioUnix.DesktopAppInfo).get_startup_wm_class?.()
    for (const key of [id, wmClass]) {
      if (key) index.set(key.toLowerCase(), icon)
    }
  }
  return index
}

/** Icon of the app that owns a window, given the window class. */
export function iconForClass(windowClass: string) {
  icons ??= buildIndex()
  return icons.get(windowClass.toLowerCase()) ?? FALLBACK
}
