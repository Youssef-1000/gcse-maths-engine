import { useState } from 'preact/hooks'
import type { Level } from '../engine/index.ts'

// Preserve totals saved by versions that offered on-site practice.
type Progress = { attempted: number; correct: number }
type State = { level: Level | null; progress: Progress[] }
const storageKey = 'spawnpointmaths.v1'

function load(): State {
  const initial: State = {
    level: null,
    progress: Array.from({ length: 4 }, () => ({ attempted: 0, correct: 0 })),
  }
  try {
    const saved: State = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
    if (
      saved &&
      [null, 0, 1, 2, 3].includes(saved.level) &&
      Array.isArray(saved.progress) &&
      saved.progress.length === 4 &&
      saved.progress.every(
        (p) =>
          Number.isSafeInteger(p.attempted) &&
          Number.isSafeInteger(p.correct) &&
          p.correct >= 0 &&
          p.correct <= p.attempted,
      )
    )
      return saved
  } catch {
    /* Private browsing or invalid data. Keep progress in memory. */
  }
  return initial
}

export function useStudy() {
  const [state, setState] = useState(load)
  const [temporary, setTemporary] = useState(false)
  const level = state.level ?? 0
  function save(next: State) {
    setState(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      setTemporary(true)
    }
  }
  return {
    level,
    chosen: state.level !== null,
    temporary,
    select: (level: Level) => save({ ...state, level }),
  }
}
export type Study = ReturnType<typeof useStudy>
