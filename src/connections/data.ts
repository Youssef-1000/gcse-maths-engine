import { progress, restore, type Run, type Results } from '../../engine/connections/play.ts'
import type { Mode } from '../../engine/connections/puzzles.ts'
export const storageKey = (mode: Mode) => 'spawnpointmaths.connections.v1.' + mode
const backup = new Map<string, string>()
export function load(mode: Mode, date: string, order: number[]) {
  const key = storageKey(mode)
  let saved = backup.get(key)
  let temporary = !!saved
  if (!saved)
    try {
      saved = localStorage.getItem(key) ?? ''
    } catch {
      temporary = true
    }
  const days: Results = {}
  let run: Run | undefined
  try {
    const book = JSON.parse(saved || '{}')
    for (const [day, entry] of Object.entries<Results[string]>(book.days ?? {})) {
      if (
        /^\d{4}-\d\d-\d\d$/.test(day) &&
        Number.isFinite(Date.parse(day)) &&
        typeof entry?.won === 'boolean' &&
        Number.isInteger(entry.errors) &&
        entry.errors >= 0 &&
        entry.errors <= 4
      )
        days[day] = entry
    }
    if (book.date === date) run = restore(book.run, order)
  } catch {
    /* A damaged save should never prevent play. */
  }
  return { run, days, temporary, saved }
}
export function persist(mode: Mode, date: string, days: Results, run: Run) {
  const results = { ...days }
  if (run.ended !== undefined) {
    const { solved, lives } = progress(run)
    results[date] = { won: solved.length === 4, errors: 4 - lives }
  }
  const saved = JSON.stringify({ date, days: results, run })
  const key = storageKey(mode)
  let temporary = false
  try {
    localStorage.setItem(key, saved)
    backup.delete(key)
  } catch {
    backup.set(key, saved)
    temporary = true
  }
  return { run, days: results, temporary, saved }
}
