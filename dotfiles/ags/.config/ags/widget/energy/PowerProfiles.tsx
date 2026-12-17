import { Gtk } from "ags/gtk4"
import { activeProfile, ProfileOption, setProfile } from "../../lib/powerProfiles"
import * as text from "../../strings"

function Profile({ name, icon }: ProfileOption) {
  const active = activeProfile.as((current) => current === name)
  const { label, description } = text.energy.profiles[name] ?? { label: name, description: "" }

  return (
    <button class={active.as((on) => (on ? "profile active" : "profile"))} onClicked={() => setProfile(name)}>
      <box spacing={12}>
        <image iconName={icon} pixelSize={18} />
        <box orientation={Gtk.Orientation.VERTICAL} hexpand valign={Gtk.Align.CENTER}>
          <label class="profile-title" label={label} xalign={0} />
          <label class="profile-description" label={description} xalign={0} />
        </box>
        <image visible={active} iconName="object-select-symbolic" pixelSize={16} />
      </box>
    </button>
  )
}

/** One row per power profile, the active one highlighted. */
export default function PowerProfiles({ profiles }: { profiles: ProfileOption[] }) {
  return (
    <box class="profiles" orientation={Gtk.Orientation.VERTICAL} spacing={4}>
      <label class="section" label={text.energy.title} xalign={0} />
      {profiles.map((profile) => (
        <Profile {...profile} />
      ))}
    </box>
  )
}
