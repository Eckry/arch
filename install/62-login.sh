#!/bin/bash
# Graphical login screen: greetd starts a small Hyprland, which shows the dots
# for the password of the user that runs this (system/greetd/greeter). Its PAM
# file also unlocks gnome-keyring with that password.
# Run it again after changing the theme. It is used from the next reboot.
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

SOURCE="$REPO_DIR/system/greetd"
TARGET=/etc/greetd
CURSOR=theme_BlackCrosshair-Hypr

# The first one in the file is the background of the window.
background="$(sed -n '/background-color:/{s/.*: \(.*\);/\1/p;q}' "$THEME_SYSTEM_DIR/greeter.css")"
[[ -n $background ]] || die "greeter.css has no background color"

# Remove what older versions of this module installed.
sudo rm -rf "$TARGET"/{share,greeter,regreet.toml,regreet.css}

sed "s|@USER@|$USER|; s|@BACKGROUND@|$background|" "$SOURCE/hyprland.lua" |
  sudo install -Dm644 /dev/stdin "$TARGET/hyprland.lua"
sudo install -Dm644 -t "$TARGET" "$SOURCE/config.toml" "$THEME_SYSTEM_DIR/greeter.css"
sudo install -Dm644 -t "$TARGET/greeter" "$SOURCE"/greeter/*.js
sudo install -Dm644 "$SOURCE/pam" /etc/pam.d/greetd

# The login screen cannot read the home directory, so it needs copies.
sudo mkdir -p "$TARGET/share/icons"
sudo cp -rT --no-preserve=ownership \
  "$REPO_DIR/dotfiles/cursors/.local/share/icons/$CURSOR" "$TARGET/share/icons/$CURSOR"
sudo install -Dm644 "$REPO_DIR/wallpapers/wp_lake_colorful.png" "$TARGET/wallpaper.png"

sudo systemctl enable greetd
