import AstalNetwork from "gi://AstalNetwork"
import Pango from "gi://Pango"
import { Accessor, createBinding, createComputed, createState, For } from "ags"
import { Gtk } from "ags/gtk4"
import { connect, isEnterprise, PasswordError, strongestPerNetwork } from "../../lib/wifi"
import { logger } from "../../utils/debug"

interface NetworkProps {
  ap: AstalNetwork.AccessPoint
  active: Accessor<boolean>
  onConnect: (password?: string) => Promise<void>
  onDisconnect: () => void
}

function Network({ ap, active, onConnect, onDisconnect }: NetworkProps) {
  const [asking, setAsking] = createState(false)
  const [message, setMessage] = createState("")
  let entry: Gtk.PasswordEntry

  async function attempt(password?: string) {
    if (isEnterprise(ap)) return setMessage("Red empresarial: usa nmtui")
    setMessage("Conectando…")
    try {
      await onConnect(password)
      setAsking(false)
      setMessage("")
    } catch (error) {
      setMessage((error as Error).message)
      if (error instanceof PasswordError) {
        setAsking(true)
        entry.grab_focus()
      } else {
        logger.error("wifi:", error)
      }
    }
  }

  return (
    <box orientation={Gtk.Orientation.VERTICAL}>
      <button
        class={active.as((on) => (on ? "row active" : "row"))}
        onClicked={() => (active.peek() ? onDisconnect() : attempt())}
      >
        <box spacing={10}>
          <image iconName={createBinding(ap, "iconName")} pixelSize={16} />
          <label hexpand xalign={0} label={ap.ssid ?? ""} ellipsize={Pango.EllipsizeMode.END} />
          <label class="status" visible={message.as(Boolean)} label={message} />
          <image
            visible={ap.requiresPassword}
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
        placeholderText="Contraseña"
        onActivate={(self) => {
          attempt(self.text)
          self.text = ""
        }}
      />
    </box>
  )
}

export default function WifiList({ wifi }: { wifi: AstalNetwork.Wifi }) {
  const activeName = createBinding(wifi, "activeAccessPoint").as((ap) => ap?.ssid ?? null)
  const accessPoints = createBinding(wifi, "accessPoints")

  const networks = createComputed(() => {
    const isActive = (ap: AstalNetwork.AccessPoint) => Number(ap.ssid === activeName())
    return strongestPerNetwork(accessPoints()).sort((a, b) => isActive(b) - isActive(a))
  })

  return (
    <scrolledwindow class="list" heightRequest={220} hscrollbarPolicy={Gtk.PolicyType.NEVER}>
      <box orientation={Gtk.Orientation.VERTICAL} spacing={2}>
        <For each={networks} id={(ap) => ap.ssid}>
          {(ap: AstalNetwork.AccessPoint) => (
            <Network
              ap={ap}
              active={activeName.as((name) => name === ap.ssid)}
              onConnect={(password) => connect(wifi, ap.ssid!, password)}
              onDisconnect={() => wifi.deactivate_connection(null)}
            />
          )}
        </For>
      </box>
    </scrolledwindow>
  )
}
