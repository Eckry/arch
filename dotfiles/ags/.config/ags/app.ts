import app from "ags/gtk4/app"
import style from "./style/main.scss"
import { watchLowBattery } from "./lib/batteryAlert"
import { togglePanel } from "./lib/panels"
import Bars from "./widget/Bars"
import Popups from "./widget/notifications/Popups"
import Osd from "./widget/osd/Osd"

/** `ags request toggle <panel>`: used by the Hyprland keybinds. */
function handleRequest([command, name]: string[], respond: (response: string) => void) {
  if (command !== "toggle" || !name) return respond("usage: toggle <panel>")
  respond(togglePanel(name) ? "ok" : `no panel shown named ${name}`)
}

app.start({
  css: style,
  requestHandler: handleRequest,
  main() {
    watchLowBattery()
    Bars()
    Popups()
    Osd()
  },
})
