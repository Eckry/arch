#!/bin/bash
# System services and firewall.
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw --force enable

sudo systemctl enable --now \
  NetworkManager bluetooth ntpd ufw fstrim.timer paccache.timer

# Start with the graphical session: password prompts for apps, and idle lock.
systemctl --user enable hyprpolkitagent hypridle
