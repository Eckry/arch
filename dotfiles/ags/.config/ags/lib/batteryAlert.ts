import { execAsync } from "ags/process"
import battery, { CRITICAL, LOW } from "./battery"
import { logger } from "../utils/debug"
import * as text from "../strings"

function notify(urgency: "normal" | "critical", percentage: number) {
  execAsync([
    "notify-send",
    "--app-name=battery",
    "--icon=battery-caution-symbolic",
    `--urgency=${urgency}`,
    text.battery.lowTitle,
    text.battery.lowBody(percentage),
  ]).catch((error) => logger.error("battery alert:", error))
}

/** Notifies once at each threshold, and again only after charging. */
export function watchLowBattery() {
  let warnedAt = 1

  function check() {
    if (!battery.isPresent) return
    if (battery.charging) {
      warnedAt = 1
      return
    }
    const { percentage } = battery
    const threshold = [CRITICAL, LOW].find((limit) => percentage <= limit)
    if (threshold === undefined || threshold >= warnedAt) return
    warnedAt = threshold
    notify(threshold === CRITICAL ? "critical" : "normal", percentage)
  }

  battery.connect("notify::percentage", check)
  battery.connect("notify::charging", check)
  check()
}
