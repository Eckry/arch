import { execAsync } from "ags/process"
import { logger } from "../utils/debug"
import { runCommand } from "./hyprland"

interface PowerAction {
  label: string
  icon: string
  confirm: boolean
  run: () => void
}

const systemctl = (verb: string) => () => {
  execAsync(["systemctl", verb]).catch((error) => logger.error(`systemctl ${verb}:`, error))
}

export const powerActions: PowerAction[] = [
  {
    label: "Bloquear",
    icon: "system-lock-screen-symbolic",
    confirm: false,
    // Started by Hyprland: if the bar restarts, the screen stays locked.
    run: () => runCommand("pidof hyprlock || hyprlock"),
  },
  {
    label: "Suspender",
    icon: "weather-clear-night-symbolic",
    confirm: false,
    run: systemctl("suspend"),
  },
  {
    label: "Reiniciar",
    icon: "system-reboot-symbolic",
    confirm: true,
    run: systemctl("reboot"),
  },
  {
    label: "Apagar",
    icon: "system-shutdown-symbolic",
    confirm: true,
    run: systemctl("poweroff"),
  },
]
