import { useState, useEffect } from 'preact/hooks'
import { bank } from '../../engine/scroll/bank.ts'
import { facts } from '../../engine/scroll/recall.ts'
import { empty, type Model, type Draw, type Track } from '../../engine/scroll/model.ts'
type Session = { model: Model; current?: Draw; result?: { value: string; hit: boolean } }
export type Book = Record<Track, Session> & {
  salt: number
  tasks: Record<string, number>
  tier?: Exclude<Track, 'feed'>
}
export const storageKey = 'spawnpointmaths.scroll.v1'
const fresh = (): Book => ({
  salt: Math.ceil(Math.random() * 2 ** 30),
  tasks: {},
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
      if (
        !Number.isSafeInteger(book.salt) ||
        !book.tasks ||
        !['Foundation', 'Higher', undefined].includes(book.tier)
      )
        throw Error()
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
        const pool = track === 'feed' ? bank : facts
        const keys = new Set(pool.map((f) => (track === 'feed' ? f.code : f.id)))
        for (const [k, v] of Object.entries(m.seen))
          if (!keys.has(k) || !v || !Number.isFinite(v.mass) || !Number.isFinite(v.hits))
            delete m.seen[k]
        if (s.current && !pool.some((f) => f.id === s.current?.id)) {
          delete s.current
          delete s.result
        }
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
    set({ book, temporary, raw })
  }
  return { ...state, save }
}
