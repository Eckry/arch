import AstalMpris from "gi://AstalMpris"
import { createBinding } from "ags"
import * as text from "../../strings"

interface Props {
  player: AstalMpris.Player
  class: string
  iconSize: number
}

export default function PlayButton({ player, class: className, iconSize }: Props) {
  const { PLAYING } = AstalMpris.PlaybackStatus

  return (
    <button class={className} tooltipText={text.media.playPause} onClicked={() => player.play_pause()}>
      <image
        iconName={createBinding(player, "playbackStatus").as((status) =>
          status === PLAYING ? "media-playback-pause-symbolic" : "media-playback-start-symbolic",
        )}
        pixelSize={iconSize}
      />
    </button>
  )
}
