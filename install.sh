#!/bin/bash
# Sets up this Arch configuration on a PC that already has a basic archinstall.
#
#   ./install.sh                 run every module in order
#   ./install.sh dotfiles shell  run only these modules
#
# Each file in install/ named NN-name.sh is a module. To add a step, add a file.
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$REPO_DIR/install/lib.sh"

find_module() {
  local module
  for module in "$REPO_DIR"/install/[0-9][0-9]-"$1".sh; do
    [[ -f $module ]] && { echo "$module"; return; }
  done
  die "unknown module: $1"
}

[[ $EUID -ne 0 ]] || die "run this as your normal user, it calls sudo when needed"

modules=()
if (($#)); then
  for name in "$@"; do
    module="$(find_module "$name")"
    modules+=("$module")
  done
else
  modules=("$REPO_DIR"/install/[0-9][0-9]-*.sh)
fi

for module in "${modules[@]}"; do
  log "$(basename "$module" .sh)"
  bash "$module"
done
log "done"
