/** 0.385 -> "39%" */
export const percent = (value: number) => `${Math.round(value * 100)}%`

/** 75 -> "1:15" */
export function clockTime(seconds: number) {
  const total = Math.max(0, Math.floor(seconds))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const rest = String(total % 60).padStart(2, "0")
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, "0")}:${rest}` : `${minutes}:${rest}`
}

/** "Title\n  #shorts" -> "Title #shorts": keeps text from adding lines to the bar. */
export const oneLine = (text: string) => text.replace(/\s+/g, " ").trim()
