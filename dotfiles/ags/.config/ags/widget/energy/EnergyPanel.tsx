import { createBinding } from "ags"
import { Gtk } from "ags/gtk4"
import battery from "../../lib/battery"
import { ProfileOption } from "../../lib/powerProfiles"
import BatteryStatus from "./BatteryStatus"
import PowerProfiles from "./PowerProfiles"

/** Battery on top, power profiles below. Either can be missing on a desktop. */
export default function EnergyPanel({ profiles }: { profiles: ProfileOption[] }) {
  const hasBattery = createBinding(battery, "isPresent")

  return (
    <box class="energy" orientation={Gtk.Orientation.VERTICAL} spacing={14}>
      <box visible={hasBattery}>
        <BatteryStatus />
      </box>
      {profiles.length > 1 && <PowerProfiles profiles={profiles} />}
    </box>
  )
}
