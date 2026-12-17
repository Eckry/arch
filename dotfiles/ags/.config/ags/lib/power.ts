import { execAsync } from "ags/process"
import { logger } from "../utils/debug"
import { runCommand } from "./hyprland"

export type PowerActionId = "lock" | "suspend" | "reboot" | "poweroff"

interface PowerAction {
  id: PowerActionId
  icon: string
  confirm: boolean
  run: () => void
}

const systemctl = (verb: string) => () => {
  execAsync(["systemctl", verb]).catch((error) => logger.error(`systemctl ${verb}:`, error))
}

export const powerActions: PowerAction[] = [
  {
    id: "lock",
    icon: "system-lock-screen-symbolic",
    confirm: false,
    // Started by Hyprland: if the bar restarts, the screen stays locked.
    run: () => runCommand("pidof hyprlock || hyprlock"),
  },
  {
    id: "suspend",
    icon: "weather-clear-night-symbolic",
    confirm: false,
    run: systemctl("suspend"),
  },
  {
    id: "reboot",
    icon: "system-reboot-symbolic",
    confirm: true,
    run: systemctl("reboot"),
  },
  {
    id: "poweroff",
    icon: "system-shutdown-symbolic",
    confirm: true,
    run: systemctl("poweroff"),
  },
]
