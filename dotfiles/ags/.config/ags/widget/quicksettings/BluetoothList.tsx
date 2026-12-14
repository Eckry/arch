import AstalBluetooth from "gi://AstalBluetooth"
import Pango from "gi://Pango"
import { createBinding, createComputed, createState, For } from "ags"
import { Gtk } from "ags/gtk4"
import { sortDevices, toggleDevice } from "../../lib/bluetooth"
import { logger } from "../../utils/debug"
import { percent } from "../../utils/format"

function Device({ device }: { device: AstalBluetooth.Device }) {
  const name = createBinding(device, "name")
  const connected = createBinding(device, "connected")
  const paired = createBinding(device, "paired")
  const battery = createBinding(device, "batteryPercentage")
  const [message, setMessage] = createState("")

  const status = createComputed(() => {
    if (message()) return message()
    if (!paired()) return "Nuevo"
    if (!connected()) return ""
    return battery() > 0 ? percent(battery()) : "Conectado"
  })

  async function toggle() {
    setMessage(device.paired && device.connected ? "Desconectando…" : "Conectando…")
    try {
      await toggleDevice(device)
      setMessage("")
    } catch (error) {
      logger.error("bluetooth:", error)
      setMessage("Falló")
    }
  }

  return (
    <button
      // The name can arrive some time after the device is found.
      visible={name.as(Boolean)}
      class={connected.as((on) => (on ? "row active" : "row"))}
      onClicked={toggle}
    >
      <box spacing={10}>
        <image
          iconName={createBinding(device, "icon").as((icon) =>
            icon ? `${icon}-symbolic` : "bluetooth-symbolic",
          )}
          pixelSize={16}
        />
        <label
          hexpand
          xalign={0}
          label={name.as((text) => text ?? "")}
          ellipsize={Pango.EllipsizeMode.END}
        />
        <label class="status" label={status} />
      </box>
    </button>
  )
}

export default function BluetoothList({ bluetooth }: { bluetooth: AstalBluetooth.Bluetooth }) {
  return (
    <scrolledwindow class="list" heightRequest={220} hscrollbarPolicy={Gtk.PolicyType.NEVER}>
      <box orientation={Gtk.Orientation.VERTICAL} spacing={2}>
        <For each={createBinding(bluetooth, "devices").as(sortDevices)}>
          {(device: AstalBluetooth.Device) => <Device device={device} />}
        </For>
      </box>
    </scrolledwindow>
  )
}
