import { Gtk } from "ags/gtk4"
import BluetoothWidget from "../../BluetoothWidget"

export default function Bluetooth() {
  let button: Gtk.Button
  let popover: Gtk.Popover

  function toggle() {
    if (popover.visible) {
      popover.popdown()
    } else {
      popover.popup()
    }
  }

  return (
    <box>
      <button
        $={(self) => {
          button = self
        }}
        onClicked={toggle}
        class="bluetooth-button"
      >
        <image
          class="color-accent"
          icon_name="bluetooth-symbolic"
          pixelSize={20}
        />
      </button>

      <popover
        $={(self) => {
          popover = self
          self.set_parent(button)
        }}
        position={Gtk.PositionType.BOTTOM}
        hasArrow={false}
      >
        <BluetoothWidget />
      </popover>
    </box>
  )
}
