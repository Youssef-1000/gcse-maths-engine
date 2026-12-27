import { lives, type History, type Run } from './run.ts'

export const historyKey = 'spawnpointmaths.gauntlet.v1'
export const prefsKey = historyKey + '.preferences'
// Keep arbitrary pasted prose out of persistent storage.
export const mathsOnly = (text: string) => text.length <= 80 && /^[0-9a-zA-Z\s+.=−%²³^×÷*/()·⋅∕⁄\[\]–-]*$/.test(text)
  && !/[a-z]{3}/i.test(text)

function valid(run: Run) {
  if (!run || !Number.isSafeInteger(run.started) || !Number.isInteger(run.cleared) ||
      run.cleared < 0 || run.cleared > 9 || !Array.isArray(run.topics) || run.topics.length !== 9 ||
      run.topics.some(t => typeof t !== 'string' || t.length > 150) ||
      !Array.isArray(run.misses) || run.misses.length !== 9 ||
      typeof run.draft !== 'string' || run.draft.length > 80) return false
  if (run.misses.some((a, i) => !Array.isArray(a) || a.length > 3 || (i > run.cleared && a.length) ||
    (i < run.cleared && a.length === 3) || a.some(t => typeof t !== 'string' || t.length > 80))) return false
  if (lives(run) < 0 || (lives(run) === 0 && !run.misses[run.cleared]?.length)) return false
  return run.cleared === 9 || lives(run) === 0
    ? Number.isSafeInteger(run.ended) && run.ended! >= run.started : run.ended === undefined
}

export function restore(raw: string | null): History {
  try {
    return Object.fromEntries(Object.entries<Run>(JSON.parse(raw || '{}'))
      .filter(([date, run]) => /^\d{4}-\d\d-\d\d$/.test(date) && Number.isFinite(Date.parse(date)) &&
        new Date(date).toISOString().slice(0, 10) === date && valid(run)))
  } catch { return {} }
}

let memory: History = {}
let temporary = false
export function load() {
  try {
    if (!temporary) memory = restore(localStorage.getItem(historyKey))
  } catch { temporary = true }
  return { history: memory, temporary }
}

export function save(history: History, date: string, run: Run) {
  memory = { ...history, [date]: run }
  try {
    localStorage.setItem(historyKey, JSON.stringify(memory))
    temporary = false
  } catch { temporary = true }
  return { history: memory, temporary }
}
export type Prefs = { motion: boolean; sound: boolean; timer: boolean; keys: boolean }
export function preferences(): Prefs {
  const p = { motion: !matchMedia('(prefers-reduced-motion: reduce)').matches, sound: true,
    timer: true, keys: matchMedia('(pointer: coarse), (max-width: 720px)').matches }
  try {
    const saved = JSON.parse(localStorage.getItem(prefsKey) || '{}')
    for (const key of Object.keys(p) as (keyof Prefs)[]) if (typeof saved[key] === 'boolean') p[key] = saved[key]
  } catch { /* Default settings work without storage. */ }
  return p
}
