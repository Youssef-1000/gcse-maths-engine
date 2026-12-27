import { ukDate } from '../timetables.ts'
import type { Question } from '../../engine/gauntlet/types.ts'

export const worlds = [
  'The Meadows', 'The Forest', 'The Ocean', 'The Mountains', 'The Neon City',
  'The Storm', 'The Volcano', 'Outer Space', 'The Singularity',
]
export const accents = ['#7df1b8', '#adee77', '#65e6fc', '#a8d7ff', '#dfa6ff', '#b6acff', '#ff9878', '#ffb86c', '#ffdc6b']
export const dayKey = (now = Date.now()) => ukDate(new Date(now))
export const challengeNumber = (date: string) => 1 + (Date.parse(date) - Date.UTC(2026, 0, 1)) / 86400000
export function nextMidnight(date: string) {
  const utc = Date.parse(date) + 86400000
  return dayKey(utc - 3600000) === date ? utc : utc - 3600000
}
export function duration(ms: number, countdown = false) {
  const seconds = Math.max(0, Math.floor(ms / 1000))
  const values = [Math.floor(seconds / 60) % 60, seconds % 60]
  if (countdown || seconds >= 3600) values.unshift(Math.floor(seconds / 3600))
  return values.map(n => String(n).padStart(2, '0')).join(':')
}

export type Run = {
  started: number
  ended?: number
  cleared: number
  // Only previously submitted wrong answers are needed to reconstruct a run.
  misses: string[][]
  topics: string[]
  draft: string
}
export type History = Record<string, Run>
export function start(questions: Question[], now: number): Run {
  return { started: now, cleared: 0, misses: questions.map(() => []), topics: questions.map(q => q.topic), draft: '' }
}
export const lives = (run: Run) => 3 - run.misses.reduce((n, a) => n + a.length, 0)
export const reached = (run: Run) => Math.min(9, run.cleared + 1)
export const elapsed = (run: Run, now = Date.now()) => Math.max(0, (run.ended ?? now) - run.started)
export const clean = (run: Run) => run.misses.slice(0, run.cleared).filter(a => !a.length).length
export function respond(run: Run, value: string, verdict: 'correct' | 'wrong' | 'invalid', now: number): Run {
  if (run.ended !== undefined || verdict === 'invalid' || !value.trim()) return run
  const next = { ...run, draft: '' }
  if (verdict === 'correct') next.cleared++
  else next.misses = run.misses.map((a, i) => i === run.cleared ? [...a, value.trim()] : a)
  if (next.cleared === 9 || lives(next) === 0) next.ended = Math.max(run.started, now)
  return next
}

export function record(history: History, today: string) {
  const dates = Object.keys(history).filter(d => d <= today).sort()
  let previous = -Infinity, streak = 0, longest = 0, wins = 0, perfect = 0, total = 0, best = 0
  let halfway = false, first = false, comeback = false, fast = false
  const distribution = Array<number>(9).fill(0)
  const topics = new Map<string, { first: number; played: number }>()
  for (const date of dates) {
    const run = history[date]
    const n = challengeNumber(date)
    streak = n === previous + 1 ? streak + 1 : 1
    longest = Math.max(longest, streak)
    previous = n
    total += run.cleared
    best = Math.max(best, reached(run))
    first ||= run.cleared >= 1
    halfway ||= run.cleared >= 5
    distribution[reached(run) - 1]++
    if (run.cleared === 9) {
      wins++
      if (lives(run) === 3) perfect++
      comeback ||= run.misses.slice(0, 4).flat().length === 2
      fast ||= elapsed(run) < 180000
    }
    run.topics.forEach((topic, i) => {
      if (i >= run.cleared && !run.misses[i].length) return
      const t = topics.get(topic) ?? { first: 0, played: 0 }
      t.played++
      if (!run.misses[i].length) t.first++
      topics.set(topic, t)
    })
  }
  if (previous < challengeNumber(today) - 1) streak = 0
  const sorted = [...topics].map(([topic, t]) => ({ topic, ...t, rate: t.first / t.played }))
    .sort((a, b) => b.rate - a.rate || b.played - a.played)
  const achievements = [
    ['🌱', 'First Steps', 'Complete Grade 1', first],
    ['🎓', 'Halfway There', 'Complete Grade 5', halfway],
    ['🌋', 'Into the Inferno', 'Reach Grade 7', best >= 7],
    ['🚀', 'Beyond Earth', 'Reach Grade 8', best >= 8],
    ['👑', 'Gauntlet Champion', 'Complete Grade 9', wins > 0],
    ['💎', 'Flawless', 'Win without losing a life', perfect > 0],
    ['❤️', 'Against All Odds', 'Enter Grade 5 on your last life and win', comeback],
    ['⚡', 'Speedrunner', 'Win in under three minutes', fast],
    ['🔥', 'Dedicated', 'Play seven consecutive days', longest >= 7],
    ['🏅', 'Unstoppable', 'Play 30 consecutive days', longest >= 30],
    ['🧠', 'Mathematician', 'Win 100 daily Gauntlets', wins >= 100],
  ] as const
  return { dates: dates.reverse(), wins, best, perfect, total, streak, longest, distribution, achievements, sorted }
}
export type Stats = ReturnType<typeof record>
export function pattern(run: Run) {
  return run.misses.map((a, i) => i < run.cleared ? ['🟩', '🟨', '🟧'][a.length] : i === run.cleared ? '🟥' : '⬛')
}
export const gameURL = 'https://spawnpointmaths.com/gauntlet/'
export function title(run: Run) {
  if (!lives(run)) return 'Reached Grade ' + reached(run)
  return lives(run) === 3 ? 'PERFECT RUN' : 'Grade 9 Champion'
}
export function shareText(date: string, run: Run, streak: number) {
  return [
    (run.cleared === 9 ? '👑' : '🔥') + ' Grade 9 Gauntlet #' + challengeNumber(date),
    pattern(run).join(''), '',
    '🏆 ' + title(run), '✅ ' + run.cleared + '/9 completed',
    ...(lives(run) ? ['❤️'.repeat(lives(run))] : []),
    '⏱️ ' + duration(elapsed(run)), '🔥 ' + streak + '-day streak', '', 'Can you beat me?', gameURL,
  ].join('\n')
}
