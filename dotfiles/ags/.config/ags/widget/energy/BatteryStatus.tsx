import { createBinding, createComputed } from "ags"
import { Gtk } from "ags/gtk4"
import battery from "../../lib/battery"
import * as text from "../../strings"
import { percent } from "../../utils/format"

/** Charge, time left and a bar with the level. */
export default function BatteryStatus() {
  const percentage = createBinding(battery, "percentage")
  const charging = createBinding(battery, "charging")
  const timeToEmpty = createBinding(battery, "timeToEmpty")
  const timeToFull = createBinding(battery, "timeToFull")

  return (
    <box class="battery-status" hexpand orientation={Gtk.Orientation.VERTICAL} spacing={10}>
      <box spacing={12}>
        <image iconName={createBinding(battery, "batteryIconName")} pixelSize={32} />
        <box orientation={Gtk.Orientation.VERTICAL} valign={Gtk.Align.CENTER}>
          <label class="battery-percent numeric" label={percentage.as(percent)} xalign={0} />
          <label
            class="battery-time"
            label={createComputed(() => text.battery.status(charging(), timeToEmpty(), timeToFull()))}
            xalign={0}
          />
        </box>
      </box>
      <levelbar class={charging.as((on) => (on ? "charging" : ""))} value={percentage} />
    </box>
  )
}
