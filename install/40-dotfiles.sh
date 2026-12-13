#!/bin/bash
# Links every stow package in dotfiles/ into the home directory.
# Files that are in the way are moved to a backup, never deleted.
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

DOTFILES="$REPO_DIR/dotfiles"
BACKUP="$HOME/.dotfiles-backup/$(date +%Y%m%d-%H%M%S)"

is_linked() { [[ "$(realpath -m "$1")" == "$(realpath -m "$2")" ]]; }

backup_conflicts() {
  local package="$1" file source target
  while IFS= read -r -d '' file; do
    source="$DOTFILES/$package/$file"
    target="$HOME/$file"
    [[ -e $target || -L $target ]] || continue
    is_linked "$target" "$source" && continue
    mkdir -p "$BACKUP/$(dirname "$file")"
    mv "$target" "$BACKUP/$file"
    echo "backed up ~/$file"
  done < <(cd "$DOTFILES/$package" && find . -name node_modules -prune -o \
    -name @girs -prune -o \( -type f -o -type l \) -printf '%P\0')
}

# Real directories, so stow links inside them instead of linking them whole
# and other programs do not end up writing into the repo.
mkdir -p "$HOME/.config/systemd/user" "$HOME/.config/yazi" "$HOME/.local/bin" "$HOME/.local/share/icons"

for path in "$DOTFILES"/*/; do
  package="$(basename "$path")"
  backup_conflicts "$package"
  stow -d "$DOTFILES" -t "$HOME" "$package"
  echo "linked $package"
done
