import GObject from "gi://GObject"
import { createBinding, createState, For } from "ags"
import Gtk from "gi://Gtk?version=4.0"
import Bluetooth from "gi://AstalBluetooth"

import Checkbox from "./components/generic/Checkbox"
import { logger } from "../utils/debug"

export default function BluetoothWidget() {
  const bluetooth = Bluetooth.get_default()
  const adapter = bluetooth.get_adapter()

  if (!adapter) {
    logger.error('No hay adapter de bluetooth.')
    return <label label='No hay bluetooth adapter' />
  }

  const [bluetoothActivated, setBluetoothActivated] =
    createState(adapter.get_powered())

  const [discovering, setDiscovering] =
    createState(adapter.get_discovering())

  function toggleBluetooth() {
    setBluetoothActivated(prev => !prev)
    adapter?.set_powered(!bluetoothActivated())
  }

  function toggleDiscovery() {
    if (discovering()) adapter?.stop_discovery()
    else adapter?.start_discovery()

    setDiscovering(prev => !prev)
  }

  // Properties:
  // alias, icon, name, address
  const [devices, setDevices] = createState([
    ...bluetooth.get_devices()
  ])

  bluetooth.connect("device-added", (_, device) => {
    setDevices(prev => {
      if (prev.some(d => d.address === device.address) || !device.name)
        return prev

      return [...prev, device]
    })
  })

  bluetooth.connect("device-removed", (_, device) => {
    setDevices(prev =>
      prev.filter(d => d.address !== device.address)
    )
  })

  return (
    <box orientation={Gtk.Orientation.VERTICAL} class="bluetooth-widget-container">
      <box>
        <button onClicked={toggleBluetooth}>
          <Checkbox className="bluetooth-switch" activated={bluetoothActivated} />
        </button>
        <button onClicked={toggleDiscovery}>
          <Checkbox className="bluetooth-switch" activated={discovering} />
        </button>
      </box>
      <box orientation={Gtk.Orientation.VERTICAL} class='bluetooth-list'>
        <For each={devices}>
          {(device) => {
            return (
              <box class="bluetooth-device">
                <label label={device.name} />
              </box>
            )
          }
          }
        </For>
      </box >
    </box >
  )
}
