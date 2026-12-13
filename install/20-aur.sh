#!/bin/bash
# AUR packages, bootstrapping yay first.
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

install_yay() {
  local build_dir
  build_dir="$(mktemp -d)"
  git clone --depth 1 https://aur.archlinux.org/yay.git "$build_dir/yay"
  (cd "$build_dir/yay" && makepkg -si)
  rm -rf "$build_dir"
}

command -v yay >/dev/null || install_yay

mapfile -t packages < "$REPO_DIR/packages/aur.txt"
yay -S --needed "${packages[@]}"
