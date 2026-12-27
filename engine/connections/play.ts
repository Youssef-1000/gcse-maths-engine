import { challengeNumber } from '../game-day.ts'
import { sets, type Mode } from './puzzles.ts'

export type Run = {
  started: number
  ended?: number
  guesses: number[][]
  order: number[]
  selected: number[]
}
export const newRun = (order: number[], started: number): Run => ({
  started,
  guesses: [],
  selected: [],
  order,
})
export const colour = (id: number) => Math.floor(id / 4)
const key = (ids: number[]) => ids.reduce((n, id) => n | (1 << id), 0)
export const correct = (guess: number[]) => sets.findIndex((g) => key(g) === key(guess))
export function progress(run: Run) {
  const solved = run.guesses.map(correct).filter((i) => i >= 0)
  return { solved, lives: 4 - run.guesses.length + solved.length }
}

export function submit(run: Run, now: number) {
  const guess = run.selected
  if (
    run.ended !== undefined ||
    guess.length !== 4 ||
    new Set(guess).size !== 4 ||
    !guess.every((i) => run.order.includes(i))
  )
    return { run, message: 'Select four different tiles.' }
  if (run.guesses.some((g) => key(g) === key(guess)))
    return { run, message: 'Already tried. No mistake used.' }
  const group = correct(guess)
  const next: Run = {
    ...run,
    guesses: [...run.guesses, guess],
    selected: [],
    order: run.order.filter((i) => colour(i) !== group),
  }
  const { solved, lives } = progress(next)
  if (!lives || solved.length === 4) next.ended = Math.max(now, run.started)
  const near = sets.some((set) => guess.filter((id) => set.includes(id)).length === 3)
  return {
    run: next,
    message: group >= 0 ? 'Connected!' : near ? 'One away!' : 'Try another connection.',
  }
}

// Reconstruct from actual guesses so an invalid save cannot unlock groups.
export function restore(value: unknown, order: number[]): Run | undefined {
  if (!value || typeof value !== 'object') return
  const data = value as Run
  if (!Number.isSafeInteger(data.started) || !Array.isArray(data.guesses) || data.guesses.length > 7)
    return
  let run = newRun(order, data.started)
  for (const selected of data.guesses) {
    if (!Array.isArray(selected) || selected.length !== 4) return
    const next = submit({ ...run, selected }, data.ended ?? data.started).run
    if (next.guesses.length === run.guesses.length) return
    run = next
  }
  if (run.ended !== data.ended || (data.ended !== undefined && !Number.isSafeInteger(data.ended))) return
  for (const ids of [data.order, data.selected]) {
    if (
      !Array.isArray(ids) ||
      ids.length > 16 ||
      new Set(ids).size !== ids.length ||
      !ids.every((id) => run.order.includes(id))
    )
      return
  }
  if (
    data.order.length !== run.order.length ||
    data.selected.length > 4 ||
    (data.ended !== undefined && data.selected.length)
  )
    return
  return { ...run, order: data.order, selected: data.selected }
}

export type Results = Record<string, { won: boolean; errors: number }>
export function stats(days: Results, today: string) {
  let longest = 0,
    streak = 0,
    previous = -Infinity,
    wins = 0,
    perfect = 0
  const dates = Object.keys(days)
    .filter((date) => date <= today)
    .sort()
  for (const date of dates) {
    const day = challengeNumber(date)
    if (days[date].won) {
      streak = day === previous + 1 ? streak + 1 : 1
      wins++
      if (!days[date].errors) perfect++
      longest = Math.max(streak, longest)
    } else streak = 0
    previous = day
  }
  if (previous < challengeNumber(today) - 1) streak = 0
  return { played: dates.length, wins, perfect, streak, longest }
}

export function resultText(run: Run, mode: Mode, date: string, streak: number, time: string) {
  const rows = run.guesses.map((g) => g.map((id) => ['🟨', '🟩', '🟦', '🟪'][colour(id)]).join(''))
  return [
    '🧩 Maths Connections #' + challengeNumber(date) + ' · ' + mode,
    ...rows,
    '',
    progress(run).solved.length + '/4 groups · 🔥 ' + streak + '-day streak · ⏱️ ' + time,
    'https://spawnpointmaths.com/connections/' + (mode === 'Higher' ? '?level=higher' : ''),
  ].join('\n')
}
