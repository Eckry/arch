import AstalTray from "gi://AstalTray"
import { createBinding, createEffect, For, onCleanup } from "ags"
import { Gdk, Gtk } from "ags/gtk4"

function TrayItem({ item }: { item: AstalTray.TrayItem }) {
  const menuModel = createBinding(item, "menuModel")
  const actionGroup = createBinding(item, "actionGroup")
  const menu = Gtk.PopoverMenu.new_from_model(null)
  menu.hasArrow = false

  function openMenu() {
    if (!item.menuModel) return
    item.about_to_show() // some apps only fill the menu now
    menu.popup()
  }

  function setup(button: Gtk.Button) {
    menu.set_parent(button)
    createEffect(() => menu.set_menu_model(menuModel()), { immediate: true })
    createEffect(() => button.insert_action_group("dbusmenu", actionGroup()), { immediate: true })
    onCleanup(() => menu.unparent())
  }

  return (
    <button
      $={setup}
      class="tray-item"
      tooltipMarkup={createBinding(item, "tooltipMarkup").as((text) => text ?? "")}
      onClicked={() => (item.isMenu ? openMenu() : item.activate(0, 0))}
    >
      <Gtk.GestureClick button={Gdk.BUTTON_SECONDARY} onPressed={openMenu} />
      <image gicon={createBinding(item, "gicon")} pixelSize={16} />
    </button>
  )
}

/** Icons of background apps: left click opens the app, right click its menu. */
export default function Tray() {
  const items = createBinding(AstalTray.get_default(), "items")

  return (
    <box visible={items.as((all) => all.length > 0)}>
      <For each={items}>{(item: AstalTray.TrayItem) => <TrayItem item={item} />}</For>
    </box>
  )
}
