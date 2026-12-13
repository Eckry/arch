#!/bin/bash
# Dark mode and icons for every app that follows the system settings.
set -euo pipefail

interface=org.gnome.desktop.interface
gsettings set "$interface" color-scheme prefer-dark
gsettings set "$interface" gtk-theme adw-gtk3-dark
gsettings set "$interface" icon-theme Papirus-Dark
