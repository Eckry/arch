import { dontDisturb, hidePopups, history } from "../../lib/notifications"
import { panel } from "../../lib/panels"
import * as text from "../../strings"
import History from "../notifications/History"

export default function Notifications() {
  return (
    <menubutton
      $={panel("notifications")}
      class="notifications"
      tooltipText={history.as((list) => text.notifications.tooltip(list.length))}
    >
      <box spacing={6}>
        <image
          iconName={dontDisturb.as((on) =>
            on ? "notifications-disabled-symbolic" : "preferences-system-notifications-symbolic",
          )}
          pixelSize={16}
        />
        <label
          class="numeric"
          visible={history.as((list) => list.length > 0)}
          label={history.as((list) => String(list.length))}
        />
      </box>
      <popover hasArrow={false} onShow={hidePopups}>
        <History />
      </popover>
    </menubutton>
  )
}
