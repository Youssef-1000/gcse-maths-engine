import { estimate } from '../../engine/scroll/estimate.ts'
import type { Book } from './store'

// Keep the question bank out of the initial site bundle.
export const storageKey = 'spawnpointmaths.scroll.v1'
type Estimate = ReturnType<typeof estimate>
const listeners = new Set<(level: Estimate) => void>()

export function currentEstimate(): Estimate {
  try {
    const book: Book = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
    if (book && Number.isSafeInteger(book.salt) && Number.isFinite(book.feed.model.rating.value))
      return estimate(book.feed.model)
  } catch {
    // No usable saved feed.
  }
}

export function publishBook(book: Book) {
  const level = estimate(book.feed.model)
  listeners.forEach((notify) => notify(level))
}

export function subscribe(notify: (level: Estimate) => void) {
  const reload = (event: StorageEvent) => {
    if (!event.key || event.key === storageKey) notify(currentEstimate())
  }
  listeners.add(notify)
  window.addEventListener('storage', reload)
  return () => {
    listeners.delete(notify)
    window.removeEventListener('storage', reload)
  }
}
