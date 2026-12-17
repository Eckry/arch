import { For } from "ags"
import { Gtk } from "ags/gtk4"
import { clearHistory, dontDisturb, history, setDontDisturb } from "../../lib/notifications"
import * as text from "../../strings"
import Card from "./Card"

export default function History() {
  const isEmpty = history.as((list) => list.length === 0)

  return (
    <box class="panel history" orientation={Gtk.Orientation.VERTICAL} spacing={12}>
      <box spacing={8}>
        <label class="heading" label={text.notifications.title} hexpand xalign={0} />
        <button class="clear" visible={isEmpty.as((empty) => !empty)} onClicked={clearHistory}>
          <label label={text.notifications.clearAll} />
        </button>
      </box>
      <box>
        <label label={text.notifications.doNotDisturb} hexpand xalign={0} />
        <switch active={dontDisturb} onNotifyActive={({ active }) => setDontDisturb(active)} />
      </box>
      <label class="empty" visible={isEmpty} label={text.notifications.empty} />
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
