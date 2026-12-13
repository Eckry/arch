// Login screen: the wallpaper and, over it, a dot for each letter of the
// password of one user.
// Usage: gjs -m main.js <user>
import Gdk from "gi://Gdk?version=4.0"
import Gio from "gi://Gio"
import GLib from "gi://GLib"
import Gtk from "gi://Gtk?version=4.0"
import System from "system"
import { login, WrongPassword } from "./greetd.js"

const DIR = "/etc/greetd"

// Time to see the red dots, a bit longer than the animation in greeter.css.
const ERROR_MS = 600

// The messages of the session go to the journal (journalctl -t hyprland), so
// no text flashes before the desktop appears.
const SESSION = {
  command: ["systemd-cat", "--identifier=hyprland", "/usr/bin/start-hyprland"],
  env: ["XDG_SESSION_TYPE=wayland", "XDG_CURRENT_DESKTOP=Hyprland"],
}

const [user] = System.programArgs
if (!user) {
  printerr("usage: gjs -m main.js <user>")
  System.exit(2)
}

function loadStyle(display) {
  const provider = new Gtk.CssProvider()
  provider.load_from_path(`${DIR}/greeter.css`)
  Gtk.StyleContext.add_provider_for_display(
    display,
    provider,
    Gtk.STYLE_PROVIDER_PRIORITY_APPLICATION,
  )
}

/** Adds or removes the class that warns about caps lock. */
function watchCapsLock(widget, display) {
  const keyboard = display.get_default_seat()?.get_keyboard()
  if (!keyboard) return
  const update = () =>
    keyboard.capsLockState ? widget.add_css_class("caps") : widget.remove_css_class("caps")
  keyboard.connect("notify::caps-lock-state", update)
  update()
}

function PasswordDots(onLogin) {
  const entry = new Gtk.Entry({
    visibility: false,
    invisibleChar: "●".codePointAt(0),
    inputPurpose: Gtk.InputPurpose.PASSWORD,
    xalign: 0.5,
    halign: Gtk.Align.CENTER,
    valign: Gtk.Align.CENTER,
  })

  function reject() {
    entry.remove_css_class("checking")
    entry.add_css_class("error")
    GLib.timeout_add(GLib.PRIORITY_DEFAULT, ERROR_MS, () => {
      entry.text = ""
      entry.remove_css_class("error")
      entry.editable = true
      return GLib.SOURCE_REMOVE
    })
  }

  entry.connect("activate", async () => {
    const password = entry.text
    if (!password || !entry.editable) return
    entry.editable = false
    entry.add_css_class("checking")
    try {
      await login({ user, password, ...SESSION })
      onLogin()
    } catch (error) {
      if (!(error instanceof WrongPassword)) logError(error, "login failed")
      reject()
    }
  })

  return entry
}

const app = new Gtk.Application({
  applicationId: "arch.greeter",
  flags: Gio.ApplicationFlags.NON_UNIQUE,
})

app.connect("activate", () => {
  const display = Gdk.Display.get_default()
  loadStyle(display)

  const dots = PasswordDots(() => app.quit())
  watchCapsLock(dots, display)

  const overlay = new Gtk.Overlay({
    child: new Gtk.Picture({
      file: Gio.File.new_for_path(`${DIR}/wallpaper.png`),
      contentFit: Gtk.ContentFit.COVER,
    }),
  })
  overlay.add_overlay(dots)

  const window = new Gtk.ApplicationWindow({ application: app, child: overlay, decorated: false })
  window.fullscreen()
  window.present()
  dots.grab_focus()
})

GLib.set_prgname("arch.greeter")
System.exit(app.run([]))
