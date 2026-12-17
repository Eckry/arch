import AstalBluetooth from "gi://AstalBluetooth"
import AstalNetwork from "gi://AstalNetwork"
import Wp from "gi://AstalWp"
import { Accessor, createBinding, createComputed, With } from "ags"
import { Gtk } from "ags/gtk4"
import { anyConnected } from "../../lib/bluetoothDevices"
import brightness from "../../lib/brightness"
import * as text from "../../strings"
import LevelSlider from "../shared/LevelSlider"
import Tile from "../shared/Tile"
import BluetoothList from "./BluetoothList"
import WifiList from "./WifiList"

export type Page = "none" | "wifi" | "bluetooth"

interface Props {
  page: Accessor<Page>
  onPage: (page: Page) => void
}

interface TileProps {
  expanded: Accessor<boolean>
  onExpand: () => void
}

/** Turning something off also closes its list, which would show nothing. */
function toggle(turnOn: boolean, set: (on: boolean) => void, { expanded, onExpand }: TileProps) {
  set(turnOn)
  if (!turnOn && expanded.peek()) onExpand()
}

function WifiTile(props: TileProps & { wifi: AstalNetwork.Wifi }) {
  const { wifi, expanded, onExpand } = props
  const enabled = createBinding(wifi, "enabled")
  const ssid = createBinding(wifi, "ssid")

  return (
    <Tile
      title={text.wifi.title}
      icon={createBinding(wifi, "iconName")}
      status={createComputed(() =>
        enabled() ? ssid() || text.wifi.disconnected : text.quickSettings.off,
      )}
      active={enabled}
      expanded={expanded}
      onToggle={() => toggle(!wifi.enabled, (on) => (wifi.enabled = on), props)}
      onExpand={onExpand}
    />
  )
}

function BluetoothTile(props: TileProps & { adapter: AstalBluetooth.Adapter }) {
  const { adapter, expanded, onExpand } = props
  const powered = createBinding(adapter, "powered")

  return (
    <Tile
      title={text.bluetooth.title}
      icon={powered.as((on) => (on ? "bluetooth-active-symbolic" : "bluetooth-disabled-symbolic"))}
      status={createComputed(() =>
        powered()
          ? anyConnected()
            ? text.bluetooth.connected
            : text.bluetooth.on
          : text.quickSettings.off,
      )}
      active={powered}
      expanded={expanded}
      onToggle={() => toggle(!adapter.powered, (on) => (adapter.powered = on), props)}
      onExpand={onExpand}
    />
  )
}

function AudioSlider({ endpoint, tooltip }: { endpoint: Wp.Endpoint; tooltip: string }) {
  return (
    <LevelSlider
      icon={createBinding(endpoint, "volumeIcon")}
      value={createBinding(endpoint, "volume")}
      onChange={(value) => (endpoint.volume = value)}
      onIconClicked={() => (endpoint.mute = !endpoint.mute)}
      tooltip={tooltip}
    />
  )
}

export default function Panel({ page, onPage }: Props) {
  const bluetooth = AstalBluetooth.get_default()
  const wifi = createBinding(AstalNetwork.get_default(), "wifi")
  const adapter = createBinding(bluetooth, "adapter")
  const { defaultSpeaker, defaultMicrophone } = Wp.get_default().audio

  const shown = (name: Page) => page.as((current) => current === name)
  const tile = (name: Page): TileProps => ({
    expanded: shown(name),
    onExpand: () => onPage(page.peek() === name ? "none" : name),
  })

  return (
    <box class="panel" orientation={Gtk.Orientation.VERTICAL} spacing={12}>
      <box spacing={8} homogeneous>
        {/* Each With has its own box: it adds its child at the end. */}
        <box visible={wifi.as(Boolean)}>
          <With value={wifi}>{(device) => device && <WifiTile wifi={device} {...tile("wifi")} />}</With>
        </box>
        <box visible={adapter.as(Boolean)}>
          <With value={adapter}>
            {(current: AstalBluetooth.Adapter | null) =>
              current && <BluetoothTile adapter={current} {...tile("bluetooth")} />
            }
          </With>
        </box>
      </box>

      <box visible={shown("wifi")}>
        <With value={wifi}>
          {(device) => device && <WifiList wifi={device} shown={shown("wifi")} />}
        </With>
      </box>
      <box visible={shown("bluetooth")}>
        <BluetoothList shown={shown("bluetooth")} />
      </box>

      <AudioSlider endpoint={defaultSpeaker} tooltip={text.quickSettings.mute} />
      <AudioSlider endpoint={defaultMicrophone} tooltip={text.quickSettings.muteMicrophone} />
      {brightness && (
        <LevelSlider
          icon="display-brightness-symbolic"
          value={brightness.value}
          onChange={brightness.set}
        />
      )}
    </box>
  )
}
