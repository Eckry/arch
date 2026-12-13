import Hyprland from "gi://AstalHyprland"
import { logger } from "../utils/debug"

const hyprland = Hyprland.get_default()

// AstalHyprland's own focus() and dispatch() send the old syntax, which
// Hyprland rejects when its config is written in Lua.
function dispatch(dispatcher: string) {
  hyprland.message_async(`dispatch ${dispatcher}`, (_, result) => {
    const reply = hyprland.message_finish(result)
    if (reply.trim() !== "ok") logger.error("hyprland:", reply)
  })
}

export function focusWorkspace(id: number) {
  dispatch(`hl.dsp.focus({ workspace = ${id} })`)
}

/** Moves through the existing workspaces. */
export function focusRelativeWorkspace(direction: 1 | -1) {
  dispatch(`hl.dsp.focus({ workspace = "e${direction > 0 ? "+1" : "-1"}" })`)
}

export default hyprland
