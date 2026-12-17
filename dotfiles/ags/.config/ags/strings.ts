// Every text the user reads, in one place, so the language stays the same
// everywhere. lib/ returns states and codes; this file turns them into words.
import type { DeviceStatus } from "./lib/bluetoothDevices"
import type { PowerActionId } from "./lib/power"
import type { NetworkStatus } from "./lib/wifiNetworks"
import { percent } from "./utils/format"

/** "1 h 5 min", from seconds. */
function duration(seconds: number) {
  const minutes = Math.round(seconds / 60)
  const hours = Math.floor(minutes / 60)
  return hours > 0 ? `${hours} h ${minutes % 60} min` : `${minutes} min`
}

export const battery = {
  lowTitle: "Batería baja",
  lowBody: (level: number) => `Queda ${percent(level)}`,
  status(charging: boolean, toEmpty: number, toFull: number) {
    if (charging) return toFull > 0 ? `Carga completa en ${duration(toFull)}` : "Cargando"
    return toEmpty > 0 ? `Quedan ${duration(toEmpty)}` : "Conectada"
  },
}

export const energy = {
  title: "Modo de energía",
  profiles: {
    "power-saver": { label: "Ahorro", description: "Más batería, menos velocidad" },
    balanced: { label: "Equilibrado", description: "Velocidad y consumo normales" },
    performance: { label: "Rendimiento", description: "Máxima velocidad, más consumo" },
  } as Record<string, { label: string; description: string } | undefined>,
}

export const power = {
  tooltip: "Bloquear, suspender o apagar",
  actions: {
    lock: "Bloquear",
    suspend: "Suspender",
    reboot: "Reiniciar",
    poweroff: "Apagar",
  } satisfies Record<PowerActionId, string>,
  confirm: (label: string) => `¿${label}?`,
}

export const notifications = {
  title: "Notificaciones",
  tooltip: (count: number) => (count > 0 ? `Notificaciones: ${count}` : "Notificaciones"),
  clearAll: "Borrar todo",
  doNotDisturb: "No molestar",
  empty: "No hay notificaciones",
  close: "Cerrar",
}

export const media = {
  previous: "Anterior",
  next: "Siguiente",
  playPause: "Reproducir o pausar",
}

export const quickSettings = {
  tooltip: "Wi-Fi, Bluetooth y sonido",
  showList: "Mostrar la lista",
  hideList: "Ocultar la lista",
  off: "Apagado",
  mute: "Silenciar",
  muteMicrophone: "Silenciar micrófono",
}

export const wifi = {
  title: "Wi-Fi",
  disconnected: "Sin conexión",
  searching: "Buscando redes…",
  password: "Contraseña",
  status: {
    "": "",
    connecting: "Conectando…",
    failed: "No se pudo conectar",
    "wrong-password": "Contraseña incorrecta",
    unavailable: "Red no disponible",
    enterprise: "Red empresarial: usa nmtui",
  } satisfies Record<NetworkStatus, string>,
}

export const bluetooth = {
  title: "Bluetooth",
  on: "Encendido",
  connected: "Conectado",
  new: "Nuevo",
  searching: "Buscando dispositivos…",
  status: {
    "": "",
    connecting: "Conectando…",
    disconnecting: "Desconectando…",
    failed: "Falló",
  } satisfies Record<DeviceStatus, string>,
}
