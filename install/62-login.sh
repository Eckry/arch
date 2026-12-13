#!/bin/bash
# Graphical login screen: greetd starts a small Hyprland, which shows regreet.
# Run it again after changing the theme. It is used from the next reboot.
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

SOURCE="$REPO_DIR/system/greetd"
CURSOR=theme_BlackCrosshair-Hypr

timezone="$(timedatectl show --property=Timezone --value)"
# The first one in the file is the background of the window.
background="$(sed -n '/background-color:/{s/.*: \(.*\);/\1/p;q}' "$THEME_SYSTEM_DIR/regreet.css")"
[[ -n $background ]] || die "regreet.css has no background color"

# install_filled <file>: copies a file with the values of this PC filled in.
install_filled() {
  sed "s|@TIMEZONE@|$timezone|; s|@BACKGROUND@|$background|" "$SOURCE/$1" |
    sudo install -Dm644 /dev/stdin "/etc/greetd/$1"
}

install_filled hyprland.lua
install_filled regreet.toml
sudo install -Dm644 -t /etc/greetd "$SOURCE/config.toml" "$THEME_SYSTEM_DIR/regreet.css"

# The login screen cannot read the home directory, so it needs copies.
sudo rm -rf /etc/greetd/share
sudo cp -rT --no-preserve=ownership "$SOURCE/share" /etc/greetd/share
sudo mkdir -p /etc/greetd/share/icons
sudo cp -rT --no-preserve=ownership \
  "$REPO_DIR/dotfiles/cursors/.local/share/icons/$CURSOR" "/etc/greetd/share/icons/$CURSOR"
sudo install -Dm644 "$REPO_DIR/wallpapers/wp_lake_colorful.png" /etc/greetd/wallpaper.png

sudo systemctl enable greetd
