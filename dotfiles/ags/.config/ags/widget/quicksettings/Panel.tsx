import AstalBluetooth from "gi://AstalBluetooth"
import AstalNetwork from "gi://AstalNetwork"
import Wp from "gi://AstalWp"
import { Accessor, createBinding, createComputed, With } from "ags"
import { Gtk } from "ags/gtk4"
import brightness from "../../lib/brightness"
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

function WifiTile({ wifi, expanded, onExpand }: TileProps & { wifi: AstalNetwork.Wifi }) {
  const enabled = createBinding(wifi, "enabled")
  const ssid = createBinding(wifi, "ssid")

  return (
    <Tile
      title="Wi-Fi"
      icon={createBinding(wifi, "iconName")}
      status={createComputed(() => (enabled() ? ssid() || "Sin conexión" : "Apagado"))}
      active={enabled}
      expanded={expanded}
      onToggle={() => (wifi.enabled = !wifi.enabled)}
      onExpand={onExpand}
    />
  )
}

function BluetoothTile(props: TileProps & { adapter: AstalBluetooth.Adapter }) {
  const { adapter, expanded, onExpand } = props
  const powered = createBinding(adapter, "powered")
  const connected = createBinding(AstalBluetooth.get_default(), "isConnected")

  return (
    <Tile
      title="Bluetooth"
      icon={powered.as((on) => (on ? "bluetooth-active-symbolic" : "bluetooth-disabled-symbolic"))}
      status={createComputed(() =>
        powered() ? (connected() ? "Conectado" : "Encendido") : "Apagado",
      )}
      active={powered}
      expanded={expanded}
      onToggle={() => (adapter.powered = !adapter.powered)}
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

  const tile = (name: Page): TileProps => ({
    expanded: page.as((current) => current === name),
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

      <box visible={page.as((current) => current === "wifi")}>
        <With value={wifi}>{(device) => device && <WifiList wifi={device} />}</With>
      </box>
      <box visible={page.as((current) => current === "bluetooth")}>
        <BluetoothList bluetooth={bluetooth} />
      </box>

      <AudioSlider endpoint={defaultSpeaker} tooltip="Silenciar" />
      <AudioSlider endpoint={defaultMicrophone} tooltip="Silenciar micrófono" />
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
