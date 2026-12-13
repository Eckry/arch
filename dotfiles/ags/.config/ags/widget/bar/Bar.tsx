import app from "ags/gtk4/app"
import { onCleanup } from "ags"
import { Astal, Gdk } from "ags/gtk4"
import Battery from "./Battery"
import Bluetooth from "./Bluetooth"
import Clock from "./Clock"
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
        <box $type="start" class="group">
          <Workspaces />
        </box>
        <box $type="center" class="group">
          <Clock />
        </box>
        <box $type="end" class="group">
          <Bluetooth />
          <Volume />
          <Battery />
        </box>
      </centerbox>
    </window>
  )
}
