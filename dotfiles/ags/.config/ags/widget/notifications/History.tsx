import { For } from "ags"
import { Gtk } from "ags/gtk4"
import { clearHistory, dontDisturb, history, setDontDisturb } from "../../lib/notifications"
import Card from "./Card"

export default function History() {
  const isEmpty = history.as((list) => list.length === 0)

  return (
    <box class="panel history" orientation={Gtk.Orientation.VERTICAL} spacing={12}>
      <box spacing={8}>
        <label class="heading" label="Notificaciones" hexpand xalign={0} />
        <button class="clear" visible={isEmpty.as((empty) => !empty)} onClicked={clearHistory}>
          <label label="Borrar todo" />
        </button>
      </box>
      <box>
        <label label="No molestar" hexpand xalign={0} />
        <switch active={dontDisturb} onNotifyActive={({ active }) => setDontDisturb(active)} />
      </box>
      <label class="empty" visible={isEmpty} label="No hay notificaciones" />
      <scrolledwindow
        visible={isEmpty.as((empty) => !empty)}
        hscrollbarPolicy={Gtk.PolicyType.NEVER}
        propagateNaturalHeight
        maxContentHeight={420}
      >
        <box orientation={Gtk.Orientation.VERTICAL} spacing={8}>
          <For each={history}>{(notification) => <Card notification={notification} />}</For>
        </box>
      </scrolledwindow>
    </box>
  )
}
