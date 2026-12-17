import { createState } from "ags"
import { Gtk } from "ags/gtk4"
import { panel } from "../../lib/panels"
import { PowerActionId, powerActions } from "../../lib/power"
import * as text from "../../strings"

export default function Power() {
  // The action waiting for a second click.
  const [confirming, setConfirming] = createState<PowerActionId | null>(null)
  let popover: Gtk.Popover

  function press(action: (typeof powerActions)[number]) {
    if (action.confirm && confirming.peek() !== action.id) {
      setConfirming(action.id)
      return
    }
    popover.popdown()
    action.run()
  }

  return (
    <menubutton $={panel("power")} class="power" tooltipText={text.power.tooltip}>
      <image iconName="system-shutdown-symbolic" pixelSize={16} />
      <popover
        $={(self) => (popover = self)}
        hasArrow={false}
        onClosed={() => setConfirming(null)}
      >
        <box class="power-menu" orientation={Gtk.Orientation.VERTICAL} spacing={2}>
          {powerActions.map((action) => {
            const label = text.power.actions[action.id]
            const waiting = confirming.as((id) => id === action.id)
            return (
              <button
                class={waiting.as((on) => (on ? "row confirm" : "row"))}
                onClicked={() => press(action)}
              >
                <box spacing={10}>
                  <image iconName={action.icon} pixelSize={16} />
                  <label
                    xalign={0}
                    label={waiting.as((on) => (on ? text.power.confirm(label) : label))}
                  />
                </box>
              </button>
            )
          })}
        </box>
      </popover>
    </menubutton>
  )
}
