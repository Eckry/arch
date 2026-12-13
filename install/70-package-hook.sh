#!/bin/bash
# Pacman hook that keeps packages/*.txt up to date. It runs last, so the lists
# are not rewritten while a new PC is only half installed.
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

# The script runs as root, so it is installed as a root-owned copy.
sudo install -Dm755 "$REPO_DIR/system/pacman/save-package-lists" \
  /usr/local/bin/save-package-lists
sed "s|@PACKAGES_DIR@|$REPO_DIR/packages|" "$REPO_DIR/system/pacman/save-package-lists.hook" |
  sudo install -Dm644 /dev/stdin /etc/pacman.d/hooks/save-package-lists.hook
