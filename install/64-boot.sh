#!/bin/bash
# Boot screen with the colors of the theme (plymouth).
# Run it again after changing the theme.
# To undo it, delete the two files installed in /etc and run the last two lines.
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

[[ -f /boot/grub/grub.cfg ]] || die "this module needs GRUB"

sudo install -Dm644 -t /usr/share/plymouth/themes/arch-dots \
  "$THEME_SYSTEM_DIR/arch-dots.plymouth"
sudo plymouth-set-default-theme arch-dots

sudo install -Dm644 "$REPO_DIR/system/boot/mkinitcpio.conf" /etc/mkinitcpio.conf.d/plymouth.conf
sudo install -Dm644 "$REPO_DIR/system/boot/grub.cfg" /etc/default/grub.d/splash.cfg

sudo mkinitcpio -P
sudo grub-mkconfig -o /boot/grub/grub.cfg
