import AstalMpris from "gi://AstalMpris"
import { createState } from "ags"

type Player = AstalMpris.Player
const { PLAYING, STOPPED } = AstalMpris.PlaybackStatus

// playerctld repeats whichever player is active, so it would show up twice.
const PROXY = "org.mpris.MediaPlayer2.playerctld"

// Kept here because mpris.players holds weak references, which are not safe to
// read while a player closes. The value is the signal handler.
const players = new Map<Player, number>()

const [currentPlayer, setCurrentPlayer] = createState<Player | null>(null)

/** Stays on the same player while possible, but prefers one that is playing. */
function choosePlayer() {
  const active = [...players.keys()].filter((player) => player.playbackStatus !== STOPPED)
  const current = active.find((player) => player === currentPlayer.peek())
  const playing = active.filter((player) => player.playbackStatus === PLAYING)

  if (current && (playing.length === 0 || playing.includes(current))) return
  setCurrentPlayer(playing[0] ?? active[0] ?? null)
}

function addPlayer(player: Player) {
  if (player.busName === PROXY || players.has(player)) return
  players.set(player, player.connect("notify::playback-status", choosePlayer))
  choosePlayer()
}

function removePlayer(player: Player) {
  const handler = players.get(player)
  if (handler === undefined) return
  player.disconnect(handler)
  players.delete(player)
  choosePlayer()
}

const mpris = AstalMpris.get_default()
mpris.connect("player-added", (_, player) => addPlayer(player))
mpris.connect("player-closed", (_, player) => removePlayer(player))

/** The player to show, or null when nothing is playing or paused. */
export default currentPlayer
