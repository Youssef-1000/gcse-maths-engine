import { useState } from 'preact/hooks'
import type { Level } from '../engine/index.ts'
import { boardNames, type ExamBoard } from './timetables'
import type { Course } from './igcse'

// Preserve totals saved by versions that offered on-site practice.
type Progress = { attempted: number; correct: number }
type State = { level: Level | null; progress: Progress[]; board: ExamBoard; course: Course }
const storageKey = 'spawnpointmaths.v1'

function load(): State {
  const initial: State = {
    level: null,
    board: 'edexcel',
    course: 'Maths A',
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
        ...saved,
        board: typeof saved.board === 'string' && Object.hasOwn(boardNames, saved.board) ? saved.board : initial.board,
        course: saved.course === 'Maths B' ? saved.course : initial.course,
      }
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
    board: state.board,
    course: state.course,
    setBoard: (board: ExamBoard, course = state.course) => save({ ...state, board, course }),
    chosen: state.level !== null,
    temporary,
    select: (level: Level) => save({ ...state, level }),
  }
}
export type Study = ReturnType<typeof useStudy>
