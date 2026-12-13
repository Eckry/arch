import AstalBluetooth from "gi://AstalBluetooth"
import { createBinding, For } from "ags"
import { Gtk } from "ags/gtk4"

interface Props {
  bluetooth: AstalBluetooth.Bluetooth
  adapter: AstalBluetooth.Adapter
}

function Device({ device }: { device: AstalBluetooth.Device }) {
  const name = createBinding(device, "name")

  return (
    <label
      // The name can arrive some time after the device is found.
      visible={name.as(Boolean)}
      class={createBinding(device, "connected").as((on) => (on ? "device connected" : "device"))}
      label={name.as((text) => text ?? "")}
      xalign={0}
    />
  )
}

export default function BluetoothMenu({ bluetooth, adapter }: Props) {
  const powered = createBinding(adapter, "powered")
  const discovering = createBinding(adapter, "discovering")

  function toggleDiscovery() {
    if (adapter.discovering) adapter.stop_discovery()
    else adapter.start_discovery()
  }

  return (
    <box class="menu" orientation={Gtk.Orientation.VERTICAL} spacing={8}>
      <box>
        <label class="title" label="Bluetooth" hexpand xalign={0} />
        <switch
          active={powered}
          onNotifyActive={({ active }) => {
            if (active !== adapter.powered) adapter.powered = active
          }}
        />
      </box>
      <button class="action" sensitive={powered} onClicked={toggleDiscovery}>
        <label label={discovering.as((on) => (on ? "Detener búsqueda" : "Buscar dispositivos"))} />
      </button>
      <box orientation={Gtk.Orientation.VERTICAL} visible={powered}>
        <For each={createBinding(bluetooth, "devices")}>
          {(device: AstalBluetooth.Device) => <Device device={device} />}
        </For>
      </box>
    </box>
  )
}
