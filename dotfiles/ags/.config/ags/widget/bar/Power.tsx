import { createState } from "ags"
import { Gtk } from "ags/gtk4"
import { powerActions } from "../../lib/power"

export default function Power() {
  // Label of the action waiting for a second click.
  const [confirming, setConfirming] = createState("")
  let popover: Gtk.Popover

  function press(action: (typeof powerActions)[number]) {
    if (action.confirm && confirming.peek() !== action.label) {
      setConfirming(action.label)
      return
    }
    popover.popdown()
    action.run()
  }

  return (
    <menubutton class="power">
      <image iconName="system-shutdown-symbolic" pixelSize={16} />
      <popover
        $={(self) => (popover = self)}
        hasArrow={false}
        onClosed={() => setConfirming("")}
      >
        <box class="power-menu" orientation={Gtk.Orientation.VERTICAL} spacing={2}>
          {powerActions.map((action) => (
            <button
              class={confirming.as((label) => (label === action.label ? "row confirm" : "row"))}
              onClicked={() => press(action)}
            >
              <box spacing={10}>
                <image iconName={action.icon} pixelSize={16} />
                <label
                  xalign={0}
                  label={confirming.as((label) =>
                    label === action.label ? `¿${action.label}?` : action.label,
                  )}
                />
              </box>
            </button>
          ))}
        </box>
      </popover>
    </menubutton>
  )
}
