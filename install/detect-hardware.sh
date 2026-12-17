#!/bin/bash
# Prints the hardware profiles of this PC, one per line. Each one matches a
# list in packages/hardware/. SYSROOT lets tests point it at a fake system.
set -euo pipefail
SYSROOT="${SYSROOT:-}"

cpu_profile() {
  case "$(grep -m1 vendor_id "$SYSROOT/proc/cpuinfo")" in
    *GenuineIntel) echo cpu-intel ;;
    *AuthenticAMD) echo cpu-amd ;;
  esac
}

# gpu_profile <vendor id> <device id>
gpu_profile() {
  case "$1" in
    0x8086) echo gpu-intel ;;
    0x1002) echo gpu-amd ;;
    0x10de)
      # nvidia-open needs Turing (GTX 16xx / RTX 20xx) or newer, whose device
      # ids start at 0x1e00. Older cards use the open source nouveau driver.
      if (($2 >= 0x1e00)); then echo gpu-nvidia; else echo gpu-nvidia-legacy; fi ;;
  esac
}

gpu_profiles() {
  local device
  for device in "$SYSROOT"/sys/bus/pci/devices/*; do
    [[ -f $device/class && "$(<"$device/class")" == 0x03* ]] || continue
    gpu_profile "$(<"$device/vendor")" "$(<"$device/device")"
  done
}

# Laptop audio with a DSP needs Sound Open Firmware: Intel shows it as a
# "multimedia audio controller" (class 0x0401), AMD as its ACP (0x0480).
# Plain HD Audio (0x0403) works without it.
audio_profile() {
  local device
  for device in "$SYSROOT"/sys/bus/pci/devices/*; do
    [[ -f $device/class ]] || continue
    case "$(<"$device/vendor") $(<"$device/class")" in
      "0x8086 0x0401"* | "0x1022 0x0480"*) echo audio-sof; return ;;
    esac
  done
}

{ cpu_profile; gpu_profiles; audio_profile; } | sort -u
