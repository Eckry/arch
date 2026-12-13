#!/bin/bash
# Graphical login screen: greetd starts cage, which shows regreet.
# Run it again after changing the theme. It is used from the next reboot.
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

sudo install -Dm644 -t /etc/greetd \
  "$REPO_DIR/system/greetd/config.toml" \
  "$THEME_SYSTEM_DIR/regreet.css"
sudo install -Dm644 -t /etc/greetd/share/wayland-sessions \
  "$REPO_DIR"/system/greetd/share/wayland-sessions/*.desktop
timezone="$(timedatectl show --property=Timezone --value)"
sed "s|@TIMEZONE@|$timezone|" "$REPO_DIR/system/greetd/regreet.toml" |
  sudo install -Dm644 /dev/stdin /etc/greetd/regreet.toml
# The login screen cannot read the home directory, so it needs a copy.
sudo install -Dm644 "$REPO_DIR/wallpapers/wp_lake_colorful.png" /etc/greetd/wallpaper.png

sudo systemctl enable greetd
