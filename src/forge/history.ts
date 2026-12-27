import { challengeNumber } from '../../engine/game-day.ts'
import { ordinal } from '../../engine/forge/challenge.ts'

export const key = 'spawnpointmaths.forge.v1'
export const stages = ['Clue', 'Define', 'Forge', 'Solve']
export const letters = ['x', 'n', 't']

export type Run = {
  stage: number
  variable: string
  guesses: number[]
  blocked: number[]
  lines: string[]
  values: string[]
  hints: number
  roundHints: number
  misses: number[]
}
export function substitute(text: string, letter: string) {
  return text.replace(/(^|[^a-zA-Z])x(?![a-zA-Z])/g, '$1' + letter)
}

export function freshRun(): Run {
  return { stage: 0, variable: 'x', guesses: [], blocked: [], lines: ['', ''], values: ['', ''], hints: 0, roundHints: 0, misses: [0, 0, 0, 0] }
}

export function tries(run: Run) {
  return run.misses.reduce((a, b) => a + b, run.stage)
}
export function score(run: Run) {
  const [clue, ...maths] = run.misses
  return Math.max(20, 100 - 5 * (clue + run.hints) - 10 * maths.reduce((a, b) => a + b))
}

export type Result = { score: number; tries: number; hints: number; misses: number[] }
export function result(run: Run): Result {
  return { score: score(run), tries: tries(run), hints: run.hints, misses: run.misses }
}
export function summary(run: Run, date: string) {
  const track = run.misses.map(n => '🟧'.repeat(Math.min(n, 3)) + (n > 3 ? '…' : '') + '🟩').join('  ')
  const mode = 'Daily #' + challengeNumber(date)
  return [
    'Equation Forge · ' + mode + ' · ' + score(run) + '/100',
    track,
    tries(run) + ' tries · ' + run.hints + (run.hints === 1 ? ' hint' : ' hints'),
    'https://spawnpointmaths.com/equation-forge/',
  ].join('\n')
}

type Totals = { games: number; hints: number; best: number; distribution: number[] }
function empty(): Totals {
  return { games: 0, hints: 0, best: 0, distribution: [0, 0, 0, 0, 0] }
}
export function add(t: Totals, r: Result) {
  const distribution = [...t.distribution]
  distribution[Math.min(4, r.tries - 4)]++
  return { games: t.games + 1, hints: t.hints + r.hints, best: Math.max(t.best, r.score), distribution }
}

export type Book = {
  date: string
  today: Run
  days: Record<string, Result>
  practice: Totals
}
export function newBook(date: string): Book {
  return { date, today: freshRun(), days: {}, practice: empty() }
}

export function dailyStats(book: Book) {
  let current = 0, best = 0, last = -Infinity
  let totals = empty()
  const dates = Object.keys(book.days).filter(d => d <= book.date).sort()
  for (const date of dates) {
    const n = ordinal(date)
    current = last + 1 === n ? current + 1 : 1
    best = Math.max(best, current)
    last = n
    totals = add(totals, book.days[date])
  }
  if (last < ordinal(book.date) - 1) current = 0
  return { ...totals, current, longest: best, dates: dates.reverse() }
}

function count(n: number) {
  return Number.isSafeInteger(n) && n >= 0
}
function validRun(r: Run) {
  return r && count(r.stage) && r.stage <= 4 && letters.includes(r.variable)
    && count(r.hints) && r.hints <= 4 && count(r.roundHints) && r.roundHints <= [0, 1, 2, 1, 0][r.stage]
    && [r.guesses, r.blocked, r.misses].every(a => Array.isArray(a) && a.length <= 8 && a.every(count))
    && r.blocked.length <= 2 && r.blocked.every(i => i < 3)
    && r.misses.length === 4 && [r.lines, r.values].every(a => Array.isArray(a) && a.length === 2
      && a.every(v => typeof v === 'string' && v.length <= 120))
}

export function restore(raw: string | null, date: string): Book {
  try {
    const b: Book = JSON.parse(raw ?? 'null')
    if (!b || !validRun(b.today) || typeof b.date !== 'string' || !Number.isFinite(ordinal(b.date))
      || !count(b.practice.games) || !count(b.practice.best) || !count(b.practice.hints)
      || b.practice.distribution.length !== 5 || !b.practice.distribution.every(count)
      || Object.entries(b.days).some(([d, r]) => !/^\d{4}-\d\d-\d\d$/.test(d)
        || !Number.isFinite(ordinal(d)) || !count(r.tries) || r.tries < 4 || !count(r.hints) || r.hints > 4 || !count(r.score) || r.score > 100 || r.misses.length !== 4 || !r.misses.every(count))) return newBook(date)
    if (date === b.date) return b
    const today = freshRun()
    const old = b.days[date]
    if (old) {
      // If the device clock goes back, keep completed dates closed.
      today.stage = 4
      today.hints = old.hints
      today.misses = old.misses
    }
    return { ...b, date, today }
  } catch {
    return newBook(date)
  }
}

// Storage is deliberately separate from level, board and site settings.
let memory: Book | undefined
let failed = false
export function loadBook(date: string) {
  try {
    if (!failed) return { book: restore(localStorage.getItem(key), date), temporary: false }
    return { book: restore(JSON.stringify(memory), date), temporary: true }
  } catch {
    return { book: restore(JSON.stringify(memory), date), temporary: true }
  }
}

export function writeBook(book: Book) {
  memory = book
  try {
    // A paste into an editor might contain arbitrary prose. Save only maths.
    const maths = (value: string) => /^[0-9xyntXYNT.,()=＝+*/%^⁰¹²³⁴×÷−–·⋅∕⁄\[\]\s-]*$/.test(value) ? value : ''
    const { today } = book
    localStorage.setItem(key, JSON.stringify({
      ...book, today: { ...today, lines: today.lines.map(maths), values: today.values.map(maths) },
    }))
    failed = false
    return true
  } catch {
    failed = true
    return false
  }
}
