#!/bin/bash
# Graphical login screen: greetd starts cage, which shows regreet.
# Run it again after changing the theme. It is used from the next reboot.
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

sudo install -Dm644 -t /etc/greetd \
  "$REPO_DIR/system/greetd/config.toml" \
  "$REPO_DIR/system/greetd/regreet.toml" \
  "$THEME_SYSTEM_DIR/regreet.css"
# The login screen cannot read the home directory, so it needs a copy.
sudo install -Dm644 "$REPO_DIR/wallpapers/wp_lake_colorful.png" /etc/greetd/wallpaper.png

sudo systemctl enable greetd
