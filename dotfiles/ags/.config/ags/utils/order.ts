/** Same items in the same order. */
export function sameItems<T>(a: readonly T[], b: readonly T[]) {
  return a.length === b.length && a.every((item, i) => Object.is(item, b[i]))
}

/** Same plain data, compared by value. */
export function sameData<T>(a: T, b: T) {
  return JSON.stringify(a) === JSON.stringify(b)
}

/**
 * Keeps the keys already on screen where they are and adds new ones at the end,
 * in `sorted` order, so rows never jump while someone is looking at them.
 */
export function keepOrder(shown: readonly string[], sorted: readonly string[]) {
  const present = new Set(sorted)
  const kept = shown.filter((key) => present.has(key))
  const keptSet = new Set(kept)
  return [...kept, ...sorted.filter((key) => !keptSet.has(key))]
}
