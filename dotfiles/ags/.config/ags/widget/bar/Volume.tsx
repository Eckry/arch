import Wp from "gi://AstalWp"
import { createBinding } from "ags"
import { Gtk } from "ags/gtk4"
import { percent } from "../../utils/format"

const STEP = 0.05

export default function Volume() {
  // Always follows the current default output.
  const speaker = Wp.get_default().audio.defaultSpeaker

  function changeVolume(delta: number) {
    speaker.volume = Math.min(1, Math.max(0, speaker.volume + delta))
  }

  return (
    <button
      class={createBinding(speaker, "mute").as((muted) => (muted ? "volume muted" : "volume"))}
      tooltipText={createBinding(speaker, "description").as((text) => text ?? "")}
      onClicked={() => (speaker.mute = !speaker.mute)}
    >
      <Gtk.EventControllerScroll
        flags={
          Gtk.EventControllerScrollFlags.VERTICAL | Gtk.EventControllerScrollFlags.DISCRETE
        }
        onScroll={(_, _dx, dy) => {
          changeVolume(dy > 0 ? -STEP : STEP)
          return true
        }}
      />
      <box spacing={6}>
        <image iconName={createBinding(speaker, "volumeIcon")} pixelSize={16} />
        <label class="numeric" label={createBinding(speaker, "volume").as(percent)} />
      </box>
    </button>
  )
}
