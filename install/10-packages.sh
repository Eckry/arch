#!/bin/bash
# Official repository packages.
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

mapfile -t packages < "$REPO_DIR/packages/pacman.txt"
sudo pacman -Syu --needed "${packages[@]}"
