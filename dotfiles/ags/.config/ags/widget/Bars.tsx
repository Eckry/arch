import app from "ags/gtk4/app"
import { createExternal, For } from "ags"
import Bar from "./bar/Bar"

/** One bar per monitor, also for monitors connected later. */
export default function Bars() {
  const monitors = createExternal(app.get_monitors(), (set) => {
    const id = app.connect("notify::monitors", () => set(app.get_monitors()))
    return () => app.disconnect(id)
  })

  return <For each={monitors}>{(monitor) => <Bar gdkmonitor={monitor} />}</For>
}
