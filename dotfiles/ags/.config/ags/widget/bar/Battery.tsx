import { createBinding, createComputed } from "ags"
import battery, { describe, LOW } from "../../lib/battery"
import { percent } from "../../utils/format"

export default function Battery() {
  const percentage = createBinding(battery, "percentage")
  const charging = createBinding(battery, "charging")
  const timeToEmpty = createBinding(battery, "timeToEmpty")
  const timeToFull = createBinding(battery, "timeToFull")

  const status = createComputed(() => {
    if (charging()) return "battery charging"
    return percentage() <= LOW ? "battery low" : "battery"
  })

  return (
    <box
      class={status}
      visible={createBinding(battery, "isPresent")}
      tooltipText={createComputed(() => describe(charging(), timeToEmpty(), timeToFull()))}
      spacing={6}
    >
      <image iconName={createBinding(battery, "batteryIconName")} pixelSize={16} />
      <label class="numeric" label={percentage.as(percent)} />
    </box>
  )
}
