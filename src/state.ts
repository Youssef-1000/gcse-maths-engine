import { useState } from 'preact/hooks'
import { topics, type Level, type Topic } from '../engine/index.ts'

type Progress = { mastered: Topic[]; attempted: number; correct: number }
type State = { level: Level | null; progress: Progress[] }
const storageKey = 'spawnpointmaths.v1'

function load(): State {
  const initial: State = {
    level: null,
    progress: Array.from({ length: 4 }, () => ({ mastered: [], attempted: 0, correct: 0 })),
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
          p.correct <= p.attempted &&
          Array.isArray(p.mastered) &&
          p.mastered.every((topic) => topics.includes(topic)),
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
  const progress = state.progress[level]
  function save(next: State) {
    setState(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      setTemporary(true)
    }
  }
  function update(changes: Partial<Progress>) {
    const next = state.progress.map((p, i) => (i === level ? { ...p, ...changes } : p))
    save({ level, progress: next })
  }
  return {
    level,
    chosen: state.level !== null,
    progress,
    temporary,
    select: (level: Level) => save({ ...state, level }),
    record: (correct: boolean) =>
      update({ attempted: progress.attempted + 1, correct: progress.correct + Number(correct) }),
    toggle: (topic: Topic) =>
      update({
        mastered: progress.mastered.includes(topic)
          ? progress.mastered.filter((item) => item !== topic)
          : [...progress.mastered, topic],
      }),
  }
}
export type Study = ReturnType<typeof useStudy>
