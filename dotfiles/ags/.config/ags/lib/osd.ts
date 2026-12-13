import Wp from "gi://AstalWp"
import { createState } from "ags"
import brightness from "./brightness"

export interface Level {
  icon: string
  value: number
}

const VISIBLE_MS = 1500
const STARTUP_MS = 2000 // devices report their first values in this time

const [level, setLevel] = createState<Level | null>(null)
let timer: ReturnType<typeof setTimeout> | null = null
let paused = true
setTimeout(() => (paused = false), STARTUP_MS)

/** Off while the quick settings show the same values. */
export function pauseOsd(value: boolean) {
  paused = value
}

function show(next: Level) {
  if (paused) return
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => setLevel(null), VISIBLE_MS)
  setLevel(next)
}

function watchEndpoint(endpoint: Wp.Endpoint, signals: string[]) {
  for (const signal of signals) {
    endpoint.connect(signal, () =>
      show({ icon: endpoint.volumeIcon, value: endpoint.mute ? 0 : endpoint.volume }),
    )
  }
}

const { defaultSpeaker, defaultMicrophone } = Wp.get_default().audio
watchEndpoint(defaultSpeaker, ["notify::volume", "notify::mute"])
// Apps adjust the microphone volume by themselves, so only muting is shown.
watchEndpoint(defaultMicrophone, ["notify::mute"])

if (brightness) {
  const { value } = brightness
  value.subscribe(() => show({ icon: "display-brightness-symbolic", value: value.peek() }))
}

/** Level to show on screen, or null when nothing changed recently. */
export default level
