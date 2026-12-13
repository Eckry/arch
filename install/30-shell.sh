#!/bin/bash
# Oh My Zsh, its community plugins, and zsh as the login shell.
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

omz="$HOME/.oh-my-zsh"
clone_once https://github.com/ohmyzsh/ohmyzsh.git "$omz"
for plugin in zsh-autosuggestions zsh-syntax-highlighting; do
  clone_once "https://github.com/zsh-users/$plugin.git" "$omz/custom/plugins/$plugin"
done

if [[ "$(getent passwd "$USER" | cut -d: -f7)" != /usr/bin/zsh ]]; then
  sudo chsh -s /usr/bin/zsh "$USER"
fi
