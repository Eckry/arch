import AstalNetwork from "gi://AstalNetwork"
import Pango from "gi://Pango"
import { Accessor, For, onCleanup } from "ags"
import { Gtk } from "ags/gtk4"
import { WifiNetworks } from "../../lib/wifiNetworks"
import * as text from "../../strings"

function Network({ ssid, networks }: { ssid: string; networks: WifiNetworks }) {
  const network = networks.networks.as((all) => all.get(ssid))
  const active = network.as((info) => info?.active ?? false)
  const asking = network.as((info) => info?.asking ?? false)
  const status = network.as((info) => text.wifi.status[info?.status ?? ""])
  let entry: Gtk.PasswordEntry

  onCleanup(asking.subscribe(() => asking.peek() && entry.grab_focus()))

  return (
    <box orientation={Gtk.Orientation.VERTICAL}>
      <button
        class={active.as((on) => (on ? "row active" : "row"))}
        onClicked={() => (active.peek() ? networks.disconnect() : networks.connect(ssid))}
      >
        <box spacing={10}>
          <image iconName={network.as((info) => info?.icon ?? "")} pixelSize={16} />
          <label hexpand xalign={0} label={ssid} ellipsize={Pango.EllipsizeMode.END} />
          <label class="status" visible={status.as(Boolean)} label={status} />
          <image
            visible={network.as((info) => info?.secured ?? false)}
            iconName="network-wireless-encrypted-symbolic"
            pixelSize={14}
          />
        </box>
      </button>
      <Gtk.PasswordEntry
        $={(self) => (entry = self)}
        class="password"
        visible={asking}
        showPeekIcon
        placeholderText={text.wifi.password}
        onActivate={(self) => {
          networks.connect(ssid, self.text)
          self.text = ""
        }}
      />
    </box>
  )
}

interface Props {
  wifi: AstalNetwork.Wifi
  shown: Accessor<boolean>
}

export default function WifiList({ wifi, shown }: Props) {
  const networks = new WifiNetworks(wifi.device)
  networks.setVisible(shown.peek())
  onCleanup(shown.subscribe(() => networks.setVisible(shown.peek())))
  onCleanup(() => networks.dispose())

  return (
    <scrolledwindow class="list" heightRequest={220} hscrollbarPolicy={Gtk.PolicyType.NEVER}>
      <box orientation={Gtk.Orientation.VERTICAL} spacing={2}>
        <label
          class="empty"
          visible={networks.order.as((all) => all.length === 0)}
          label={text.wifi.searching}
        />
        {/* For adds its rows at the end of its parent, so it gets its own box. */}
        <box orientation={Gtk.Orientation.VERTICAL} spacing={2}>
          <For each={networks.order}>
            {(ssid: string) => <Network ssid={ssid} networks={networks} />}
          </For>
        </box>
      </box>
    </scrolledwindow>
  )
}
