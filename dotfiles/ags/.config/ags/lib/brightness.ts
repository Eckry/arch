import Gio from "gi://Gio"
import GLib from "gi://GLib"
import { createState } from "ags"
import { execAsync } from "ags/process"
import { logger } from "../utils/debug"

const ROOT = "/sys/class/backlight"
const MINIMUM = 0.05 // never turn the screen completely black

function findBacklight() {
  try {
    const dir = GLib.Dir.open(ROOT, 0)
    const name = dir.read_name()
    dir.close()
    return name
  } catch {
    return null
  }
}

function readNumber(path: string) {
  const [, bytes] = GLib.file_get_contents(path)
  return Number(new TextDecoder().decode(bytes))
}

function createBrightness(name: string) {
  const path = `${ROOT}/${name}/brightness`
  const maximum = readNumber(`${ROOT}/${name}/max_brightness`)
  const read = () => readNumber(path) / maximum
  const [value, setValue] = createState(read())

  // Also catches the keyboard keys.
  const monitor = Gio.File.new_for_path(path).monitor_file(Gio.FileMonitorFlags.NONE, null)
  monitor.connect("changed", () => setValue(read()))

  // Dragging sends many values: only the latest one is applied.
  let running = false
  let pending: number | null = null

  async function apply() {
    if (running) return
    running = true
    while (pending !== null) {
      const percentage = Math.round(pending * 100)
      pending = null
      await execAsync(["brightnessctl", "--quiet", "set", `${percentage}%`]).catch((error) =>
        logger.error("brightness:", error),
      )
    }
    running = false
  }

  function set(next: number) {
    pending = Math.min(1, Math.max(MINIMUM, next))
    apply()
  }

  return { value, set, monitor }
}

const backlight = findBacklight()

/** null on PCs without a screen backlight, such as most desktops. */
export default backlight ? createBrightness(backlight) : null
