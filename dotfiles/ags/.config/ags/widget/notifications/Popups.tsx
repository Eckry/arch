import app from "ags/gtk4/app"
import { For, onCleanup } from "ags"
import { Astal, Gtk } from "ags/gtk4"
import { holdPopup, popups, releasePopup } from "../../lib/notifications"
import Card from "./Card"

/** New notifications, in the corner of the focused monitor. */
export default function Popups() {
  const { TOP, RIGHT } = Astal.WindowAnchor

  // GTK does not shrink the window when a card leaves, and the empty part
  // would block clicks on what is below.
  function shrinkWithContent(window: Astal.Window) {
    onCleanup(popups.subscribe(() => window.set_default_size(-1, -1)))
  }

  return (
    <window
      $={shrinkWithContent}
      name="notifications"
      namespace="notifications"
      class="Notifications"
      application={app}
      layer={Astal.Layer.OVERLAY}
      anchor={TOP | RIGHT}
      visible={popups.as((list) => list.length > 0)}
    >
      <box class="popups" orientation={Gtk.Orientation.VERTICAL} spacing={8}>
        <For each={popups}>
          {(notification) => (
            <box>
              <Gtk.EventControllerMotion
                onEnter={() => holdPopup(notification)}
                onLeave={() => releasePopup(notification)}
              />
              <Card notification={notification} />
            </box>
          )}
        </For>
      </box>
    </window>
  )
}
