# Helpers shared by install.sh and its modules. Source it, do not run it.
REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

log() { printf '\n==> %s\n' "$*"; }
die() { printf 'error: %s\n' "$*" >&2; exit 1; }

# clone_once <url> <directory>: shallow clone, skipped when already there.
clone_once() {
  [[ -d $2/.git ]] || git clone --depth 1 "$1" "$2"
}
