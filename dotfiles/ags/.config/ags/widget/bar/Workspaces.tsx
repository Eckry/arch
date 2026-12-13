import AstalHyprland from "gi://AstalHyprland"
import { createBinding, For } from "ags"
import { Gtk } from "ags/gtk4"
import { iconForClass } from "../../lib/appIcons"
import hyprland, { focusRelativeWorkspace, focusWorkspace } from "../../lib/hyprland"
import { windowsIn } from "../../lib/windows"

function Workspace({ workspace }: { workspace: AstalHyprland.Workspace }) {
  const focused = createBinding(hyprland, "focusedWorkspace")
  const windows = windowsIn(workspace.id)

  return (
    <button
      class={focused.as((f) => (f?.id === workspace.id ? "workspace active" : "workspace"))}
      onClicked={() => focusWorkspace(workspace.id)}
    >
      <box spacing={6}>
        <label label={String(workspace.id)} />
        <box spacing={4} visible={windows.as((list) => list.length > 0)}>
          <For each={windows} id={({ address }) => address}>
            {({ windowClass }) => <image gicon={iconForClass(windowClass)} pixelSize={16} />}
          </For>
        </box>
      </box>
    </button>
  )
}

export default function Workspaces() {
  // Special workspaces, such as the scratchpad, have negative ids.
  const workspaces = createBinding(hyprland, "workspaces").as((all) =>
    all.filter(({ id }) => id > 0).sort((a, b) => a.id - b.id),
  )

  return (
    <box spacing={4}>
      <Gtk.EventControllerScroll
        flags={
          Gtk.EventControllerScrollFlags.VERTICAL | Gtk.EventControllerScrollFlags.DISCRETE
        }
        onScroll={(_, _dx, dy) => {
          focusRelativeWorkspace(dy > 0 ? 1 : -1)
          return true
        }}
      />
      <For each={workspaces}>{(workspace) => <Workspace workspace={workspace} />}</For>
    </box>
  )
}
