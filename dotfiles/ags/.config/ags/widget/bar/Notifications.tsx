import { dontDisturb, hidePopups, history } from "../../lib/notifications"
import History from "../notifications/History"

export default function Notifications() {
  return (
    <menubutton class="notifications">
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
