import app from "ags/gtk4/app"
import { Astal, Gtk } from "ags/gtk4"
import Cairo from "cairo"
import level from "../../lib/osd"
import { percent } from "../../utils/format"

/** Shows the volume or brightness for a moment after it changes. */
export default function Osd() {
  const value = level.as((current) => current?.value ?? 0)

  return (
    <window
      name="osd"
      namespace="osd"
      class="Osd"
      application={app}
      layer={Astal.Layer.OVERLAY}
      anchor={Astal.WindowAnchor.BOTTOM}
      visible={level.as(Boolean)}
      // Clicks go through to the window below.
      onMap={(self) => self.get_surface()?.set_input_region(new Cairo.Region())}
    >
      <box class="osd" spacing={12}>
        <image iconName={level.as((current) => current?.icon ?? "")} pixelSize={20} />
        <levelbar hexpand valign={Gtk.Align.CENTER} value={value} />
        <label class="numeric" widthChars={4} xalign={1} label={value.as(percent)} />
      </box>
    </window>
  )
}
