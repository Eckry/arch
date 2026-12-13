import AstalBluetooth from "gi://AstalBluetooth"
import { createBinding, With } from "ags"
import BluetoothMenu from "../BluetoothMenu"

export default function Bluetooth() {
  const bluetooth = AstalBluetooth.get_default()
  const adapter = createBinding(bluetooth, "adapter")

  return (
    <box>
      <With value={adapter}>
        {(current) =>
          current && (
            <menubutton class="bluetooth">
              <image
                iconName={createBinding(current, "powered").as((on) =>
                  on ? "bluetooth-active-symbolic" : "bluetooth-disabled-symbolic",
                )}
                pixelSize={16}
              />
              <popover hasArrow={false} onClosed={() => stopDiscovery(current)}>
                <BluetoothMenu bluetooth={bluetooth} adapter={current} />
              </popover>
            </menubutton>
          )
        }
      </With>
    </box>
  )
}

// Scanning drains the battery, so it never outlives the menu.
function stopDiscovery(adapter: AstalBluetooth.Adapter) {
  if (adapter.discovering) adapter.stop_discovery()
}
