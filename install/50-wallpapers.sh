#!/bin/bash
# Copies the wallpapers without overwriting existing ones.
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

mkdir -p "$HOME/Pictures"
cp --update=none "$REPO_DIR"/wallpapers/* "$HOME/Pictures/"
