import Battery from "gi://AstalBattery"

export const LOW = 0.2
export const CRITICAL = 0.1

/** "1 h 5 min", from seconds. */
export function formatDuration(seconds: number) {
  const minutes = Math.round(seconds / 60)
  const hours = Math.floor(minutes / 60)
  return hours > 0 ? `${hours} h ${minutes % 60} min` : `${minutes} min`
}

export function describe(charging: boolean, toEmpty: number, toFull: number) {
  if (charging) return toFull > 0 ? `Carga completa en ${formatDuration(toFull)}` : "Cargando"
  return toEmpty > 0 ? `Quedan ${formatDuration(toEmpty)}` : "Conectada"
}

export default Battery.get_default()
