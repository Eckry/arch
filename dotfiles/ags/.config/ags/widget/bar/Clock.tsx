import GLib from "gi://GLib"
import { Gtk } from "ags/gtk4"
import { createPoll } from "ags/time"
import { panel } from "../../lib/panels"

const FORMAT = "%a %d %b  %H:%M"

export default function Clock() {
  // Polls every second but only redraws when the text changes.
  const time = createPoll("", 1000, () => GLib.DateTime.new_now_local().format(FORMAT) ?? "")

  return (
    <menubutton $={panel("calendar")} class="clock">
      <label class="numeric" label={time} />
      <popover hasArrow={false}>
        <Gtk.Calendar />
      </popover>
    </menubutton>
  )
}
