import { Gtk } from "ags/gtk4"
import { activeProfile, availableProfiles, setProfile } from "../../lib/powerProfiles"

/** One button per power profile, the active one highlighted. */
export default function PowerProfiles() {
  const profiles = availableProfiles()

  return (
    <box class="profiles" spacing={4} homogeneous visible={profiles.length > 1}>
      {profiles.map(({ name, label, icon }) => (
        <button
          class={activeProfile.as((active) => (active === name ? "profile active" : "profile"))}
          onClicked={() => setProfile(name)}
        >
          <box spacing={6} halign={Gtk.Align.CENTER}>
            <image iconName={icon} pixelSize={16} />
            <label label={label} />
          </box>
        </button>
      ))}
    </box>
  )
}
