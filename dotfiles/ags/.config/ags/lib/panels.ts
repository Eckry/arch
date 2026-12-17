import GLib from "gi://GLib"
import { onCleanup } from "ags"
import { Astal, Gtk } from "ags/gtk4"
import hyprland from "./hyprland"

// The bar's popovers ("panels"), so they can also be opened from a keybind:
//   ags request toggle <name>

const FOCUS_TIMEOUT_MS = 500

const panels = new Map<Gtk.MenuButton, string>()
// Open panels and their window, saved on opening: when a panel closes because
// its button is gone, the button no longer knows its window.
const open = new Map<Gtk.MenuButton, Astal.Window>()
const fromKeybind = new WeakSet<Gtk.MenuButton>()

const windowOf = (button: Gtk.MenuButton) => button.get_root() as Astal.Window | null

/**
 * The bar ignores the keyboard, so typing goes to the focused app. While a
 * panel is open it takes the keyboard: from a click only when clicked, from a
 * keybind at once, so Escape and Tab work without the mouse.
 */
function updateKeymode(window: Astal.Window) {
  const buttons = [...open].filter(([, win]) => win === window).map(([button]) => button)
  const { NONE, ON_DEMAND, EXCLUSIVE } = Astal.Keymode
  if (buttons.length === 0) window.keymode = NONE
  else window.keymode = buttons.some((b) => fromKeybind.has(b)) ? EXCLUSIVE : ON_DEMAND
}

function onActiveChanged(button: Gtk.MenuButton) {
  const window = button.active ? windowOf(button) : open.get(button)
  if (!window) return
  if (button.active) open.set(button, window)
  else {
    open.delete(button)
    fromKeybind.delete(button)
  }
  updateKeymode(window)
}

/** Setup for a menubutton (`$={panel("name")}`), to make it a panel. */
export function panel(name: string) {
  return (button: Gtk.MenuButton) => {
    panels.set(button, name)
    const handler = button.connect("notify::active", () => onActiveChanged(button))
    onCleanup(() => {
      button.disconnect(handler)
      panels.delete(button)
      const window = open.get(button)
      open.delete(button)
      if (window) updateKeymode(window)
    })
  }
}

/** Runs `then` once the window has the keyboard, or `giveUp` after a moment. */
function whenFocused(window: Astal.Window, then: () => void, giveUp: () => void) {
  if (window.isActive) return then()
  const handler = window.connect("notify::is-active", () => {
    if (!window.isActive) return
    window.disconnect(handler)
    GLib.source_remove(timer)
    then()
  })
  const timer = GLib.timeout_add(GLib.PRIORITY_DEFAULT, FOCUS_TIMEOUT_MS, () => {
    window.disconnect(handler)
    giveUp()
    return GLib.SOURCE_REMOVE
  })
}

function openFromKeybind(button: Gtk.MenuButton) {
  const window = windowOf(button)
  if (!window) return

  // Never leaves the keyboard stuck on the bar with nothing open.
  const giveUp = () => {
    fromKeybind.delete(button)
    updateKeymode(window)
  }

  // Hyprland closes a popover at once if its window did not have the keyboard
  // first, because the bar never got the key press that opened it.
  fromKeybind.add(button)
  window.keymode = Astal.Keymode.EXCLUSIVE
  whenFocused(
    window,
    () => {
      button.popup()
      if (!button.active) giveUp()
    },
    giveUp,
  )
}

/** Opens or closes a panel, on the focused monitor if it has one. False if none is shown. */
export function togglePanel(name: string) {
  const shown = [...panels].filter(([button, n]) => n === name && button.get_mapped())
  const monitor = hyprland.focusedMonitor?.name
  const [button] =
    shown.find(([button]) => windowOf(button)?.gdkmonitor?.connector === monitor) ??
    shown[0] ??
    []
  if (!button) return false

  if (button.active) button.popdown()
  else openFromKeybind(button)
  return true
}
