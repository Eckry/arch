import AstalPowerProfiles from "gi://AstalPowerProfiles"
import { createBinding } from "ags"

export interface ProfileOption {
  name: string
  label: string
  description: string
  icon: string
}

// In the order they are shown: from saving battery to full speed.
const OPTIONS: ProfileOption[] = [
  {
    name: "power-saver",
    label: "Ahorro",
    description: "Más batería, menos velocidad",
    icon: "power-profile-power-saver-symbolic",
  },
  {
    name: "balanced",
    label: "Equilibrado",
    description: "Velocidad y consumo normales",
    icon: "power-profile-balanced-symbolic",
  },
  {
    name: "performance",
    label: "Rendimiento",
    description: "Máxima velocidad, más consumo",
    icon: "power-profile-performance-symbolic",
  },
]

const daemon = AstalPowerProfiles.get_default()

/** The profiles this PC supports. Empty if power-profiles-daemon is not running. */
export function availableProfiles(): ProfileOption[] {
  const names = new Set(daemon.get_profiles().map((profile) => profile.profile))
  return OPTIONS.filter((option) => names.has(option.name))
}

export const activeProfile = createBinding(daemon, "activeProfile")

/** Icon of the active profile. */
export const activeIcon = activeProfile.as(
  (name) => OPTIONS.find((option) => option.name === name)?.icon ?? "power-profile-balanced-symbolic",
)

export function setProfile(name: string) {
  daemon.activeProfile = name
}
