#!/bin/bash
# System services and firewall.
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw --force enable

sudo systemctl enable --now \
  NetworkManager bluetooth ntpd ufw power-profiles-daemon fstrim.timer paccache.timer

# Start with the graphical session: bar, password prompts, idle lock,
# clipboard history and USB drives.
systemctl --user enable bar hyprpolkitagent hypridle clipboard udiskie
# Keeps the secrets of apps; the login screen unlocks it (system/greetd/pam).
systemctl --user enable gnome-keyring-daemon.socket
