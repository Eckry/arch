import app from "ags/gtk4/app"
import { onCleanup } from "ags"
import { Astal, Gdk } from "ags/gtk4"
import Battery from "./Battery"
import Clock from "./Clock"
import Media from "./Media"
import Notifications from "./Notifications"
import Power from "./Power"
import QuickSettings from "./QuickSettings"
import Tray from "./Tray"
import Volume from "./Volume"
import Workspaces from "./Workspaces"

interface Props {
  gdkmonitor: Gdk.Monitor
}

export default function Bar({ gdkmonitor }: Props) {
  const { TOP, LEFT, RIGHT } = Astal.WindowAnchor
  let window: Astal.Window

  onCleanup(() => window.destroy())

  return (
    <window
      $={(self) => (window = self)}
      visible
      name={`bar-${gdkmonitor.connector}`}
      namespace="bar"
      class="Bar"
      gdkmonitor={gdkmonitor}
      exclusivity={Astal.Exclusivity.EXCLUSIVE}
      anchor={TOP | LEFT | RIGHT}
      application={app}
    >
      <centerbox class="bar">
        <box $type="start" spacing={8}>
          <box class="group">
            <Workspaces />
          </box>
          <Media />
        </box>
        <box $type="center" class="group">
          <Clock />
        </box>
        <box $type="end" class="group">
          <Tray />
          <QuickSettings />
          <Volume />
          <Battery />
          <Notifications />
          <Power />
        </box>
      </centerbox>
    </window>
  )
}
