# Arch Linux setup

My Arch configuration: Hyprland, AGS bar, kitty, zsh and Neovim. Clone it on
another PC, run one script, and use it normally.

## Install on a new PC

### 1. Base system

Boot the [Arch ISO](https://archlinux.org/download/) and connect to the
internet (Wi-Fi: `iwctl`). Then run `archinstall` with these options:

| Option | Value |
|---|---|
| Keyboard | `la-latin1` |
| Locale | `es_ES.UTF-8` |
| Bootloader | GRUB |
| Hostname | a different one for each PC |
| User | your user, **with sudo** |
| Profile | Minimal |
| Audio | PipeWire |
| Kernel | `linux` |
| Network | NetworkManager |
| Timezone | yours |

Reboot and log in as your user. For Wi-Fi, run `nmtui`.

### 2. This configuration

```bash
sudo pacman -S git
git clone https://github.com/Eckry/arch.git ~/repos/arch
cd ~/repos/arch
./install.sh
```

It asks for your password and some confirmations. If it stops, fix the error
and run it again: finished steps are skipped or repeated safely. Files it
replaces are moved to `~/.dotfiles-backup/`.

Reboot and log in. The first time you open `nvim`, wait
for the plugins, language servers and formatters to install.

### 3. Your accounts

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"

gh auth login       # choose SSH and let it create and upload a key
git -C ~/repos/arch remote set-url origin git@github.com:Eckry/arch.git
```

## Settings for one PC

- **Drivers and firmware** are detected: Intel, AMD and NVIDIA graphics, CPU
  microcode and laptop audio firmware (`install/detect-hardware.sh`).
- **Monitors** use their preferred resolution and an automatic scale. To change
  that, copy `dotfiles/hypr/.config/hypr/hosts/ericktlap.lua` to
  `hosts/<hostname>.lua`.

## Themes

```bash
theme           # list them
theme sunset    # apply one
```

It changes the bar, window borders, notifications, lock screen, mouse cursor and
yazi. For the login and boot screens, run `./install.sh login boot` afterwards.
To make a new one, copy a file in `~/.config/theme/themes/`, change its colors
and apply it. To add another app, add a template in
`~/.config/theme/templates/`.

## Shortcuts

`SUPER + I` lists them all. They are defined in
`dotfiles/hypr/.config/hypr/binds.lua`.

Every menu of the bar also opens from the keyboard: `SUPER + W` for Wi-Fi,
Bluetooth and sound, `SUPER + SHIFT + N` for notifications, `SUPER + SHIFT +
Escape` for the power menu. Escape closes them.

Touchpad: three fingers sideways change workspace, up is fullscreen and down
opens the dropdown terminal. Four fingers down close the window.

## Layout

| Path | Content |
|---|---|
| `install.sh` | runs the modules in `install/`; `./install.sh dotfiles` runs only one |
| `dotfiles/` | one [stow](https://www.gnu.org/software/stow/) package per app, linked into `~` |
| `packages/` | package lists, updated by a pacman hook on every install or remove |
| `packages/hardware/` | drivers and firmware for each type of hardware |
| `system/` | files installed outside the home directory |
| `wallpapers/` | copied to `~/Pictures` |

## Commits

`commits` shows the commits planned in `commits.txt` and `commits --apply`
creates them. See `commits --help`.
