import app from "ags/gtk4/app"
import style from "./style/main.scss"
import { watchLowBattery } from "./lib/batteryAlert"
import Bars from "./widget/Bars"
import Popups from "./widget/notifications/Popups"
import Osd from "./widget/osd/Osd"

app.start({
  css: style,
  main() {
    watchLowBattery()
    Bars()
    Popups()
    Osd()
  },
})
