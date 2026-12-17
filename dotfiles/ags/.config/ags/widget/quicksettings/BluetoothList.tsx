import Pango from "gi://Pango"
import { Accessor, For, onCleanup } from "ags"
import { Gtk } from "ags/gtk4"
import { DeviceInfo, devices, order, setListVisible, toggle } from "../../lib/bluetoothDevices"
import * as text from "../../strings"
import { percent } from "../../utils/format"

function statusOf(device?: DeviceInfo) {
  if (!device) return ""
  if (device.status) return text.bluetooth.status[device.status]
  if (!device.paired) return text.bluetooth.new
  if (!device.connected) return ""
  return device.battery > 0 ? percent(device.battery) : text.bluetooth.connected
}

function Device({ address }: { address: string }) {
  const device = devices.as((all) => all.get(address))
  const connected = device.as((info) => Boolean(info?.paired && info.connected))

  return (
    <button
      class={connected.as((on) => (on ? "row active" : "row"))}
      onClicked={() => toggle(address)}
    >
      <box spacing={10}>
        <image
          iconName={device.as((info) =>
            info?.icon ? `${info.icon}-symbolic` : "bluetooth-symbolic",
          )}
          pixelSize={16}
        />
        <label
          hexpand
          xalign={0}
          label={device.as((info) => info?.name ?? "")}
          ellipsize={Pango.EllipsizeMode.END}
        />
        <label class="status" label={device.as(statusOf)} />
      </box>
    </button>
  )
}

export default function BluetoothList({ shown }: { shown: Accessor<boolean> }) {
  setListVisible(shown.peek())
  onCleanup(shown.subscribe(() => setListVisible(shown.peek())))
  onCleanup(() => setListVisible(false))

  return (
    <scrolledwindow class="list" heightRequest={220} hscrollbarPolicy={Gtk.PolicyType.NEVER}>
      <box orientation={Gtk.Orientation.VERTICAL} spacing={2}>
        <label
          class="empty"
          visible={order.as((all) => all.length === 0)}
          label={text.bluetooth.searching}
        />
        {/* For adds its rows at the end of its parent, so it gets its own box. */}
        <box orientation={Gtk.Orientation.VERTICAL} spacing={2}>
          <For each={order}>{(address: string) => <Device address={address} />}</For>
        </box>
      </box>
    </scrolledwindow>
  )
}
