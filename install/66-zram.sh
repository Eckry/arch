#!/bin/bash
# Compressed swap in RAM (zram), with zswap off so pages are not compressed
# twice. The swap partition stays as a slower fallback.
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

SOURCE="$REPO_DIR/system/zram"

sudo install -Dm644 "$SOURCE/zram-generator.conf" /etc/systemd/zram-generator.conf
sudo install -Dm644 "$SOURCE/sysctl.conf" /etc/sysctl.d/99-zram.conf
sudo install -Dm644 "$SOURCE/zswap.conf" /etc/tmpfiles.d/zswap.conf

# Starting is a no-op when zram is already on: a changed size applies on the
# next boot, because a swap device in use cannot be resized.
sudo systemctl daemon-reload
sudo systemctl start dev-zram0.swap
sudo sysctl --quiet --system
sudo systemd-tmpfiles --create /etc/tmpfiles.d/zswap.conf
