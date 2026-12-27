import type { Level } from '../core.ts'
import type { Model } from './model.ts'

export function estimate(m: Model): Level | undefined {
  const ready =
    m.count >= 12 && m.rating.weight >= 9 && Object.keys(m.seen).length >= 6 && Object.keys(m.areas).length >= 3
  const established = Object.values(m.areas).filter((a) => a.weight >= 3)
  const r =
    established.length >= 3
      ? 0.66 * m.rating.value +
        (0.34 * established.reduce((n, a) => n + a.value, 0)) / established.length
      : m.rating.value
  return ready ? (r < 3.65 ? 0 : r < 5.65 ? 1 : r < 7.65 ? 2 : 3) : undefined
}
