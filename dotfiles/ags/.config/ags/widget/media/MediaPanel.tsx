import AstalMpris from "gi://AstalMpris"
import Pango from "gi://Pango"
import { createBinding } from "ags"
import { Gtk } from "ags/gtk4"
import * as text from "../../strings"
import { clockTime } from "../../utils/format"
import PlayButton from "./PlayButton"

interface Props {
  player: AstalMpris.Player
}

function Track({ player }: Props) {
  const cover = createBinding(player, "coverArt")
  const artist = createBinding(player, "artist")

  return (
    <box spacing={12}>
      <image
        class="cover"
        visible={cover.as(Boolean)}
        file={cover.as((path) => path ?? "")}
        pixelSize={72}
        overflow={Gtk.Overflow.HIDDEN}
      />
      <box orientation={Gtk.Orientation.VERTICAL} valign={Gtk.Align.CENTER} spacing={4}>
        <label
          class="title"
          label={createBinding(player, "title").as((text) => text ?? "")}
          xalign={0}
          wrap
          lines={2}
          ellipsize={Pango.EllipsizeMode.END}
          maxWidthChars={26}
        />
        <label
          class="artist"
          visible={artist.as(Boolean)}
          label={artist.as((text) => text ?? "")}
          xalign={0}
          ellipsize={Pango.EllipsizeMode.END}
          maxWidthChars={26}
        />
      </box>
    </box>
  )
}

function Progress({ player }: Props) {
  const position = createBinding(player, "position")
  const length = createBinding(player, "length")
  const canSeek = createBinding(player, "canSeek")

  return (
    // Live streams have no length.
    <box class="level" spacing={8} visible={length.as((seconds) => seconds > 0)}>
      <label class="numeric" label={position.as(clockTime)} />
      <slider
        hexpand
        sensitive={canSeek}
        max={length.as((seconds) => Math.max(seconds, 1))}
        value={position}
        onChangeValue={(_, _scroll, next) => {
          player.position = Math.min(player.length, Math.max(0, next))
          return false
        }}
      />
      <label class="numeric" label={length.as(clockTime)} />
    </box>
  )
}

export default function MediaPanel({ player }: Props) {
  return (
    <box class="panel media-panel" orientation={Gtk.Orientation.VERTICAL} spacing={12}>
      <Track player={player} />
      <Progress player={player} />
      <box halign={Gtk.Align.CENTER} spacing={16}>
        <button
          class="media-button"
          tooltipText={text.media.previous}
          sensitive={createBinding(player, "canGoPrevious")}
          onClicked={() => player.previous()}
        >
          <image iconName="media-skip-backward-symbolic" pixelSize={18} />
        </button>
        <PlayButton player={player} class="media-button main" iconSize={22} />
        <button
          class="media-button"
          tooltipText={text.media.next}
          sensitive={createBinding(player, "canGoNext")}
          onClicked={() => player.next()}
        >
          <image iconName="media-skip-forward-symbolic" pixelSize={18} />
        </button>
      </box>
    </box>
  )
}
