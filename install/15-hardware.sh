#!/bin/bash
# Microcode and graphics drivers for the hardware found in this PC.
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

mapfile -t profiles < <(bash "$REPO_DIR/install/detect-hardware.sh")
echo "detected: ${profiles[*]:-nothing specific}"

packages=()
for profile in "${profiles[@]}"; do
  mapfile -t -O "${#packages[@]}" packages < "$REPO_DIR/packages/hardware/$profile.txt"
done

((${#packages[@]})) || exit 0
sudo pacman -S --needed "${packages[@]}"
