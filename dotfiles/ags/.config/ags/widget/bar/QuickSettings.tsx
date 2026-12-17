import AstalBluetooth from "gi://AstalBluetooth"
import AstalNetwork from "gi://AstalNetwork"
import { createBinding, createState, With } from "ags"
import { pauseOsd } from "../../lib/osd"
import { panel } from "../../lib/panels"
import * as text from "../../strings"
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

  return (
    <menubutton $={panel("quick-settings")} class="quick-settings" tooltipText={text.quickSettings.tooltip}>
      <box spacing={10}>
        <NetworkIcon />
        <BluetoothIcon />
      </box>
      <popover
        hasArrow={false}
        onShow={() => pauseOsd(true)}
        onClosed={() => {
          pauseOsd(false)
          setPage("none")
        }}
      >
        <Panel page={page} onPage={setPage} />
      </popover>
    </menubutton>
  )
}
