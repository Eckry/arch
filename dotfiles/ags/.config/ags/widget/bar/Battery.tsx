import { createBinding, createComputed } from "ags"
import battery, { LOW } from "../../lib/battery"
import { panel } from "../../lib/panels"
import { activeIcon, availableProfiles } from "../../lib/powerProfiles"
import * as text from "../../strings"
import EnergyPanel from "../energy/EnergyPanel"
import Percent from "../shared/Percent"

/** Battery level, or the power profile on a PC without one. Opens the energy panel. */
export default function Battery() {
  const profiles = availableProfiles()
  const hasProfiles = profiles.length > 1
  const present = createBinding(battery, "isPresent")
  const percentage = createBinding(battery, "percentage")
  const charging = createBinding(battery, "charging")
  const timeToEmpty = createBinding(battery, "timeToEmpty")
  const timeToFull = createBinding(battery, "timeToFull")
  const batteryIcon = createBinding(battery, "batteryIconName")

  const status = createComputed(() => {
    if (!present()) return "battery"
    if (charging()) return "battery charging"
    return percentage() <= LOW ? "battery low" : "battery"
  })

  return (
    <menubutton
      $={panel("energy")}
      class={status}
      visible={present.as((on) => on || hasProfiles)}
      tooltipText={createComputed(() =>
        present() ? text.battery.status(charging(), timeToEmpty(), timeToFull()) : text.energy.title,
      )}
    >
      <box spacing={6}>
        <image
          iconName={createComputed(() => (present() ? batteryIcon() : activeIcon()))}
          pixelSize={16}
        />
        <box visible={present}>
          <Percent value={percentage} />
        </box>
      </box>
      <popover hasArrow={false}>
        <EnergyPanel profiles={profiles} />
      </popover>
    </menubutton>
  )
}
