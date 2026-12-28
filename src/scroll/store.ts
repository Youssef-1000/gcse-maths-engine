import type { Level } from '../../engine/core.ts'
import { gradeLevel } from '../maths-genie.ts'
import { storageKey, publishBook } from './sync.ts'
import { useState, useEffect } from 'preact/hooks'
import { bank } from '../../engine/scroll/bank.ts'
import { facts } from '../../engine/scroll/recall.ts'
import { empty, type Model, type Draw, type Track } from '../../engine/scroll/model.ts'
type Entry = { current: Draw; result?: { value: string; hit: boolean } }
type Position = Partial<Entry> & { history?: Entry[]; back?: number }
export type Session = Position & { model: Model }
export const levelPool = (level: Level) => bank.filter(item => gradeLevel(item.difficulty) === level)

function validatePosition(s: Position, pool: readonly { id: string }[]) {
  const valid = (d?: Draw) => !!d && Number.isSafeInteger(d.seed) && pool.some(f => f.id === d.id)
  s.history = Array.isArray(s.history) ? s.history.slice(-100).filter(e => valid(e?.current)) : []
  if (!Number.isInteger(s.back) || !s.back || s.back < 0 || s.back > s.history.length) s.back = 0
  if (!valid(s.current)) {
    delete s.current
    delete s.result
  }
}

export type Book = Record<Track, Session> & {
  selectedLevel?: Level
  levels?: Partial<Record<Level, Position>>
  salt: number
  tier?: Exclude<Track, 'feed'>
}
export { storageKey }
const fresh = (): Book => ({
  salt: Math.ceil(Math.random() * 2 ** 30),
  feed: { model: empty() },
  Foundation: { model: empty() },
  Higher: { model: empty() },
})
let memory: string | undefined
function read() {
  let raw = memory,
    temporary = !!memory
  if (!raw)
    try {
      raw = localStorage.getItem(storageKey) ?? undefined
    } catch {
      temporary = true
    }
  if (raw)
    try {
      const book = JSON.parse(raw) as Book
      if (!Number.isSafeInteger(book.salt) || !['Foundation', 'Higher', undefined].includes(book.tier))
        throw Error()
      if (![0, 1, 2, 3].includes(book.selectedLevel!)) delete book.selectedLevel
      // Retire the old checklist without discarding learning history.
      Reflect.deleteProperty(book, 'tasks')
      for (const track of ['feed', 'Foundation', 'Higher'] as const) {
        const s = book[track],
          m = s.model
        if (
          !Number.isSafeInteger(m.count) ||
          !Array.isArray(m.variants) ||
          !Array.isArray(m.recent) ||
          !Number.isFinite(m.rating.value) ||
          !m.areas ||
          !m.seen
        )
          throw Error()
        const pool = track === 'feed' ? bank : facts.filter((f) => track === 'Higher' || !f.higher)
        const keys = new Set(pool.map((f) => (track === 'feed' ? f.code : f.id)))
        for (const [k, v] of Object.entries(m.seen))
          if (!keys.has(k) || !v || !Number.isFinite(v.mass) || !Number.isFinite(v.hits))
            delete m.seen[k]
        validatePosition(s, pool)
      }
      for (const level of [0, 1, 2, 3] as const) {
        const position = book.levels?.[level]
        if (position) validatePosition(position, levelPool(level))
      }
      return { book, temporary, raw }
    } catch {
      /* Ignore unreadable saves. */
    }
  return { book: fresh(), temporary, raw }
}
export function useBook() {
  const [state, set] = useState(read)
  useEffect(() => {
    const sync = (e: StorageEvent) => {
      if (e.key === storageKey || !e.key) set(read())
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  function save(book: Book) {
    const latest = read()
    if (latest.raw !== state.raw) {
      set(latest)
      return
    }
    const raw = JSON.stringify(book)
    let temporary = false
    try {
      localStorage.setItem(storageKey, raw)
      memory = undefined
    } catch {
      memory = raw
      temporary = true
    }
    publishBook(book)
    set({ book, temporary, raw })
  }
  return { ...state, save, reset: () => save(fresh()) }
}
