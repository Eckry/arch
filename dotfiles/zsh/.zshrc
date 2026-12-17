# Oh My Zsh: https://github.com/ohmyzsh/ohmyzsh/wiki
export ZSH="$HOME/.oh-my-zsh"
ZSH_THEME="refined"

# Each plugin adds startup time: keep only the ones in use.
plugins=(
	git
	sudo                    # Escape twice adds sudo to the command
	extract                 # `extract <file>` for any archive
	history
	# Community plugins, last (install/30-shell.sh)
	zsh-autosuggestions
	zsh-syntax-highlighting
)

source "$ZSH/oh-my-zsh.sh"

export PATH="$HOME/.local/bin:$PATH"
export EDITOR=nvim VISUAL=nvim

# `z <part of a path>` jumps to a folder visited before. Shares its list with
# yazi's own jump (z key).
eval "$(zoxide init zsh)"

# Opens yazi and stays in the folder where you left it.
y() {
  local cwd_file="$(mktemp)" dir
  yazi "$@" --cwd-file="$cwd_file"
  dir="$(<"$cwd_file")"
  rm -f "$cwd_file"
  [[ -n $dir && $dir != "$PWD" ]] && cd "$dir"
}
