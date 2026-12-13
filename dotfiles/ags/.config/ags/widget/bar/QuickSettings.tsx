import AstalBluetooth from "gi://AstalBluetooth"
import AstalNetwork from "gi://AstalNetwork"
import { createBinding, createState, With } from "ags"
import { Astal, Gtk } from "ags/gtk4"
import { setDiscovery } from "../../lib/bluetooth"
import { pauseOsd } from "../../lib/osd"
import Panel, { Page } from "../quicksettings/Panel"

function NetworkIcon() {
  const network = AstalNetwork.get_default()
  const { WIRED } = AstalNetwork.Primary

  return (
    <box>
      <With value={createBinding(network, "primary")}>
        {(primary) => {
          const device = primary === WIRED ? network.wired : (network.wifi ?? network.wired)
          return device && <image iconName={createBinding(device, "iconName")} pixelSize={16} />
        }}
      </With>
    </box>
  )
}

function BluetoothIcon() {
  const bluetooth = AstalBluetooth.get_default()
  return (
    <image
      visible={createBinding(bluetooth, "isPowered")}
      iconName="bluetooth-active-symbolic"
      pixelSize={16}
    />
  )
}

export default function QuickSettings() {
  const [page, setPage] = createState<Page>("none")

  // Scanning uses battery, so it only runs while its list is on screen.
  function openPage(next: Page) {
    setPage(next)
    setDiscovery(AstalBluetooth.get_default().adapter, next === "bluetooth")
    if (next === "wifi") AstalNetwork.get_default().wifi?.scan()
  }

  // The bar only accepts the keyboard while the panel is open, for passwords.
  function setKeyboard(popover: Gtk.Popover, enabled: boolean) {
    const window = popover.get_root() as Astal.Window | null
    if (window) window.keymode = enabled ? Astal.Keymode.ON_DEMAND : Astal.Keymode.NONE
  }

  return (
    <menubutton class="quick-settings">
      <box spacing={10}>
        <NetworkIcon />
        <BluetoothIcon />
      </box>
      <popover
        hasArrow={false}
        onShow={(self) => {
          setKeyboard(self, true)
          pauseOsd(true)
        }}
        onClosed={(self) => {
          setKeyboard(self, false)
          pauseOsd(false)
          openPage("none")
        }}
      >
        <Panel page={page} onPage={openPage} />
      </popover>
    </menubutton>
  )
}
