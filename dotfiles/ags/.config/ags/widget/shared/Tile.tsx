import { Accessor } from "ags"
import { Gtk } from "ags/gtk4"
import Pango from "gi://Pango"
import * as text from "../../strings"

interface Props {
  icon: Accessor<string>
  title: string
  status: Accessor<string>
  active: Accessor<boolean>
  expanded: Accessor<boolean>
  onToggle: () => void
  onExpand: () => void
}

/** Left side turns something on or off, the arrow opens its details. */
export default function Tile(props: Props) {
  const { icon, title, status, active, expanded, onToggle, onExpand } = props

  return (
    <box class={active.as((on) => (on ? "tile active" : "tile"))}>
      <button class="tile-main" hexpand onClicked={onToggle}>
        <box spacing={10}>
          <image class="tile-icon" iconName={icon} pixelSize={18} valign={Gtk.Align.CENTER} />
          <box orientation={Gtk.Orientation.VERTICAL} valign={Gtk.Align.CENTER}>
            <label class="tile-title" label={title} xalign={0} />
            <label
              class="tile-status"
              label={status}
              xalign={0}
              ellipsize={Pango.EllipsizeMode.END}
              widthChars={13}
              maxWidthChars={13}
            />
          </box>
        </box>
      </button>
      <button
        class="tile-arrow"
        sensitive={active}
        tooltipText={expanded.as((open) => (open ? text.quickSettings.hideList : text.quickSettings.showList))}
        onClicked={onExpand}
      >
        <image
          iconName={expanded.as((open) => (open ? "pan-up-symbolic" : "pan-down-symbolic"))}
          pixelSize={16}
        />
      </button>
    </box>
  )
}
