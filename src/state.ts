import { currentEstimate, subscribe } from './scroll/sync'
import { useEffect, useState } from 'preact/hooks'
import type { Level } from '../engine/index.ts'
import { boardNames, type ExamBoard } from './timetables'

// Preserve totals saved by versions that offered on-site practice.
type Progress = { attempted: number; correct: number }
type State = { diagnostic?: Level; level: Level | null; progress: Progress[]; board: ExamBoard }
const storageKey = 'spawnpointmaths.v1'

function load(): State {
  const initial: State = {
    level: null,
    board: 'edexcel',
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
      return {
        level: saved.level,
        diagnostic: saved.diagnostic !== undefined && [0, 1, 2, 3].includes(saved.diagnostic) ? saved.diagnostic : undefined,
        progress: saved.progress,
        board: typeof saved.board === 'string' && Object.hasOwn(boardNames, saved.board) ? saved.board : initial.board,
      }
  } catch {
    /* Private browsing or invalid data. Keep progress in memory. */
  }
  return initial
}

export function useStudy() {
  const [state, setState] = useState(load)
  const [temporary, setTemporary] = useState(false)
  const [estimated, setEstimated] = useState(currentEstimate)
  useEffect(() => {
    const reload = (e: StorageEvent) => {
      if (!e.key || e.key === storageKey) setState(load())
    }
    window.addEventListener('storage', reload)
    const stop = subscribe(setEstimated)
    return () => {
      stop()
      window.removeEventListener('storage', reload)
    }
  }, [])
  const level = state.level ?? estimated ?? state.diagnostic ?? 0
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
    board: state.board,
    setBoard: (board: ExamBoard) => save({ ...state, board }),
    chosen: state.level !== null || estimated !== undefined || state.diagnostic !== undefined,
    suggest: (diagnostic: Level) => save({ ...state, diagnostic }),
    automatic: state.level === null,
    estimated,
    followEstimate: () => save({ ...state, level: null }),
    temporary,
    select: (level: Level) => save({ ...state, level }),
  }
}
export type Study = ReturnType<typeof useStudy>
