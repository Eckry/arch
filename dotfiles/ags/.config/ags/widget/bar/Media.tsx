import AstalMpris from "gi://AstalMpris"
import Pango from "gi://Pango"
import { createBinding, createComputed, With } from "ags"
import currentPlayer from "../../lib/media"
import { panel } from "../../lib/panels"
import { oneLine } from "../../utils/format"
import MediaPanel from "../media/MediaPanel"
import PlayButton from "../media/PlayButton"

function NowPlaying({ player }: { player: AstalMpris.Player }) {
  const title = createBinding(player, "title")
  const artist = createBinding(player, "artist")

  return (
    <box>
      <PlayButton player={player} class="media-toggle" iconSize={14} />
      <menubutton $={panel("media")} class="media">
        <label
          label={createComputed(() =>
            oneLine([title() || player.identity, artist()].filter(Boolean).join(" · ")),
          )}
          ellipsize={Pango.EllipsizeMode.END}
          maxWidthChars={30}
          singleLineMode
        />
        <popover hasArrow={false}>
          <MediaPanel player={player} />
        </popover>
      </menubutton>
    </box>
  )
}

/** Its own group in the bar, shown only while something plays or is paused. */
export default function Media() {
  return (
    <box class="group" visible={currentPlayer.as(Boolean)}>
      <With value={currentPlayer}>{(player) => player && <NowPlaying player={player} />}</With>
    </box>
  )
}
