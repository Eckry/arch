import app from "ags/gtk4/app"
import style from "./style/main.scss"
import { watchLowBattery } from "./lib/batteryAlert"
import Bars from "./widget/Bars"

app.start({
  css: style,
  main() {
    watchLowBattery()
    return Bars()
  },
})
