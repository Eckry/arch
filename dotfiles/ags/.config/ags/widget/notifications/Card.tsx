import AstalNotifd from "gi://AstalNotifd"
import GLib from "gi://GLib"
import Pango from "gi://Pango"
import { Gdk, Gtk } from "ags/gtk4"
import * as text from "../../strings"
import { safeMarkup } from "../../utils/markup"

interface Props {
  notification: AstalNotifd.Notification
}

const DEFAULT_ACTION = "default"

const isFile = (path: string) => GLib.file_test(path, GLib.FileTest.EXISTS)

function Picture({ notification }: Props) {
  const picture = [notification.image, notification.appIcon].find(Boolean) ?? ""
  const path = picture.replace(/^file:\/\//, "")

  if (isFile(path)) {
    return (
      <image
        class="picture"
        file={path}
        pixelSize={48}
        valign={Gtk.Align.START}
        overflow={Gtk.Overflow.HIDDEN}
      />
    )
  }
  return (
    <image
      iconName={picture || notification.desktopEntry || "dialog-information-symbolic"}
      pixelSize={32}
      valign={Gtk.Align.START}
    />
  )
}

function Actions({ notification }: Props) {
  const actions = notification.actions.filter(({ id }) => id !== DEFAULT_ACTION)

  return (
    <box class="actions" visible={actions.length > 0} spacing={6} homogeneous>
      {actions.map(({ id, label }) => (
        <button onClicked={() => notification.invoke(id)}>
          <label label={label} ellipsize={Pango.EllipsizeMode.END} />
        </button>
      ))}
    </box>
  )
}

function urgencyClass({ urgency }: AstalNotifd.Notification) {
  return urgency === AstalNotifd.Urgency.CRITICAL ? "card critical" : "card"
}

/** One notification. Clicking it opens the app, if the app supports it. */
export default function Card({ notification }: Props) {
  const time = GLib.DateTime.new_from_unix_local(notification.time).format("%H:%M") ?? ""

  function open() {
    if (notification.actions.some(({ id }) => id === DEFAULT_ACTION)) {
      notification.invoke(DEFAULT_ACTION)
    }
    notification.dismiss()
  }

  return (
    <box class={urgencyClass(notification)} orientation={Gtk.Orientation.VERTICAL} spacing={8}>
      <box spacing={12}>
        <Gtk.GestureClick button={Gdk.BUTTON_PRIMARY} onReleased={open} />
        <Picture notification={notification} />
        <box orientation={Gtk.Orientation.VERTICAL} hexpand spacing={2}>
          <box spacing={8}>
            <label
              class="summary"
              hexpand
              xalign={0}
              label={notification.summary}
              ellipsize={Pango.EllipsizeMode.END}
            />
            <label class="time" label={time} />
          </box>
          <label
            class="body"
            visible={Boolean(notification.body)}
            xalign={0}
            useMarkup
            label={safeMarkup(notification.body)}
            wrap
            wrapMode={Pango.WrapMode.WORD_CHAR}
            lines={4}
            ellipsize={Pango.EllipsizeMode.END}
            maxWidthChars={34}
          />
        </box>
        <button
          class="close"
          valign={Gtk.Align.START}
          tooltipText={text.notifications.close}
          onClicked={() => notification.dismiss()}
        >
          <image iconName="window-close-symbolic" pixelSize={14} />
        </button>
      </box>
      <Actions notification={notification} />
    </box>
  )
}
