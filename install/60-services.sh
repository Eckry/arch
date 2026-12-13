#!/bin/bash
# System services and firewall.
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw --force enable

sudo systemctl enable --now \
  NetworkManager bluetooth ntpd ufw fstrim.timer paccache.timer

# Start with the graphical session: bar, password prompts, idle lock and
# clipboard history.
systemctl --user enable bar hyprpolkitagent hypridle clipboard
