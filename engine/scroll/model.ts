import { random, type Level } from '../core.ts'
import { bank, type Item } from './bank.ts'
import { facts } from './recall.ts'

export type Track = 'feed' | 'Foundation' | 'Higher'
type Signal = {
  attempts: number
  hits: number
  mass: number
  earned: number
  last: number
  due: number
  time: number
  misses: number
  lastError: number
  run: number
}
type Rating = { value: number; weight: number }
export type Model = {
  rating: Rating
  areas: Record<string, Rating>
  seen: Record<string, Signal>
  count: number
  turn: number
  recent: string[]
  variants: string[]
  wrong: number
}
export function empty(): Model {
  return {
    rating: { value: 4, weight: 0 },
    areas: {},
    seen: {},
    count: 0,
    turn: 0,
    recent: [],
    variants: [],
    wrong: 0,
  }
}
export const area = (code: string) => {
  const [grade, n] = code.split('.').map(Number)
  const starts = [
    [6, 12, 13],
    [6, 10, 12],
    [13, 16, 19],
    [5, 9, 18],
    [6, 16, 22],
    [5, 8, 11],
    [4, 11, 16],
    [1, 8, 11],
  ][grade - 1]
  if (['5.13', '5.14', '5.15', '4.4', '8.7'].includes(code)) return 'Graphs'
  if (['1.4', '3.4', '3.5', '3.6', '3.7', '3.8', '5.2', '5.3', '6.4', '7.3'].includes(code))
    return 'Proportion'
  if (['5.4', '4.2', '7.1', '7.2'].includes(code)) return 'Number'
  if (['4.20', '5.22', '5.23', '6.12', '7.16', '7.17'].includes(code)) return 'Data'
  if (['8.2', '8.9'].includes(code)) return 'Graphs'
  if (['3.11', '5.5'].includes(code)) return 'Proportion'
  if (['5.8', '7.4', '8.5'].includes(code)) return 'Algebra'
  if (grade === 1) return n === 13 ? 'Data' : n === 12 ? 'Graphs' : 'Number'
  return n < starts[0] ? 'Number' : n < starts[1] ? 'Algebra' : n < starts[2] ? 'Geometry' : 'Data'
}
export const confidence = (s: Signal) => s.mass / (s.mass + 3)
export const mastery = (s: Signal) => (1 + s.earned) / (2 + s.mass)
export const needsWork = (s: Signal) => s.misses >= 2 && s.run < 2 && (s.run <= -2 || mastery(s) < 0.5)
export const secure = (s: Signal) => s.run >= 2 && confidence(s) >= 0.38 && mastery(s) > 0.64
const clamp = (x: number) => Math.max(1, Math.min(9, x))
export function expected(level: number, difficulty: number) {
  return 1 / (1 + Math.pow(10, (difficulty - level) / 3.25))
}
function update(r: Rating, d: number, hit: boolean, mass: number, local = false) {
  const chance = expected(r.value, d)
  const k = (local ? 1.32 : 0.86) / Math.sqrt(1 + Math.min(r.weight, 65) / 24)
  const impact = hit ? 1 - chance : -chance
  return { value: clamp(r.value + k * mass * impact), weight: r.weight + mass }
}
export type Draw = { id: string; seed: number }
export function variant(item: Item, seed: number) {
  const q = item.make(seed)
  return [q.prompt, q.formula, JSON.stringify(q.diagram || q.graph)].join('|')
}
// A skip changes the order only. A deliberate "Show me" records a retrieval miss.
export function observe(m: Model, track: Track, draw: Draw, hit: boolean | null, now: number): Model {
  const feed = track === 'feed'
  const item = feed ? bank.find((f) => f.id === draw.id) : undefined
  const fact = feed ? undefined : facts.find((f) => f.id === draw.id)
  const key = item?.code ?? draw.id
  const next = {
    ...m,
    turn: m.turn + 1,
    recent: [...m.recent.slice(-7), key],
    variants: item ? [...m.variants.slice(-39), variant(item, draw.seed)] : [],
  }
  if (hit === null) return next
  const choice = item ? item.make(draw.seed).options : fact?.options
  const mass = choice && hit ? 0.55 : 1
  const s = m.seen[key] ?? { attempts: 0, hits: 0, mass: 0, earned: 0, misses: 0, run: 0, lastError: 0 }
  const run = hit ? Math.max(1, s.run + 1) : Math.min(-1, s.run - 1)
  const interval = hit ? [0, 10, 24, 55, 100][Math.min(4, run)] : 4
  const days = hit ? [0, 1, 3, 7, 16][Math.min(4, run)] : 0.03
  next.count++
  const signal = {
    attempts: s.attempts + 1,
    hits: s.hits + Number(hit),
    misses: s.misses + Number(!hit),
    run,
    mass: s.mass * 0.89 + mass,
    earned: s.earned * 0.89 + (hit ? mass : 0),
    last: next.turn,
    due: next.turn + interval,
    time: now + days * 86400000,
    lastError: hit ? s.lastError : next.count,
  }
  next.seen = { ...m.seen, [key]: signal }
  if (item) {
    const domain = area(key)
    next.rating = update(m.rating, item.difficulty, hit, mass)
    next.areas = {
      ...m.areas,
      [domain]: update(m.areas[domain] ?? { ...m.rating, weight: 0 }, item.difficulty, hit, mass, true),
    }
    next.wrong = hit ? 0 : m.wrong + 1
  }
  return next
}

export function target(m: Model, code: string) {
  const r = m.areas[area(code)]
  if (!r) return m.rating.value
  const w = Math.min(0.85, r.weight / (r.weight + 2))
  return m.rating.value * (1 - w) + r.value * w
}
export function draw(
  m: Model,
  track: Track,
  salt: number,
  now: number,
  prereqs: Record<string, string[]> = {},
): Draw {
  const p = random((salt + Math.imul(m.turn, 0x9e3779b1)) >>> 0)
  const roll = () => p(0, 9999) / 10000
  const last = m.recent.at(-1)
  if (track !== 'feed') {
    const pool = facts.filter(
      (f) => (track === 'Higher' || !f.higher) && !m.recent.slice(-4).includes(f.id),
    )
    const challenge = track === 'Higher' && m.turn % 3 !== 2
    const rank = pool.map((f) => {
      const s = m.seen[f.id]
      const due = s && (s.due <= m.turn || s.time <= now)
      return {
        id: f.id,
        score:
          roll() +
          (challenge === f.higher ? 0.9 : 0) +
          (!s ? 2 : due ? (s.run < 0 ? 4 : 1.6) : -0.8) -
          (last && facts.find((x) => x.id === last)?.code === f.code ? 1.5 : 0),
      }
    })
    return { id: rank.sort((a, b) => b.score - a.score)[0].id, seed: p(1, 2 ** 30) }
  }
  if (!m.turn) return { id: 'journey', seed: salt }
  const retry = last && m.seen[last]?.run <= -2 ? prereqs[last]?.slice(1) : []
  const probe = m.turn % 6 === 4
  const support = m.wrong >= 2
  const offset = probe ? 1.45 : support ? -1.8 : m.turn % 5 === 2 ? -1.45 : -0.48
  const rank = bank
    .map((item) => {
      const code = item.code,
        s = m.seen[code],
        d = target(m, code)
      const wanted = clamp(d + offset + (s?.run >= 2 ? 0.65 : 0))
      const distance = Math.abs(item.difficulty - wanted)
      const eligible = s && (s.due <= m.turn || s.time <= now)
      const review = eligible && !probe && !support && m.turn % 3 !== 0
      let score = roll() * 1.8 - distance * 0.89
      if (!s) score += 0.35
      else if (review) score += s.run < 0 ? 2.05 : secure(s) ? 0.6 : 1.6
      else score -= secure(s) ? 2.3 : 1.1
      if (retry?.includes(code) && item.difficulty <= d + 0.8) score += 4
      if (last && area(code) === area(last)) score -= 0.55
      // Leave room for stronger strands even when most recent responses were misses.
      if (!m.recent.some((k) => area(k) === area(code))) score += 0.9
      if (probe && d > m.rating.value + 0.75) score += 1
      if (s && review && s.run > 0 && !secure(s) && s.attempts < 3 && m.turn % 4 === 1) score += 1.75
      if (m.recent.slice(-3).includes(code)) score -= 12
      if (s?.run && s.run < 0 && item.difficulty > d + 1 && !probe) score -= 2
      if (probe && item.difficulty < d) score -= 1.5
      return { item, score }
    })
    .sort((a, b) => b.score - a.score)
  for (const { item } of rank) {
    for (let i = 0; i < 10; i++) {
      const seed = p(1, 2 ** 30)
      if (!m.variants.includes(variant(item, seed))) return { id: item.id, seed }
    }
  }
  return { id: rank[0].item.id, seed: p(1, 2 ** 30) }
}

export function plan(m: Model) {
  const codes = Object.keys(m.seen)
  const ranked = (fn: (s: Signal) => boolean) =>
    codes
      .filter((k) => fn(m.seen[k]))
      .sort((a, b) => mastery(m.seen[a]) - mastery(m.seen[b]) || m.seen[b].last - m.seen[a].last)
  const weak = ranked(needsWork),
    strengths = ranked(secure).reverse()
  const check = ranked((s) => !secure(s) && !needsWork(s) && s.misses > 0)
  const emerging = ranked((s) => !secure(s) && !needsWork(s) && !s.misses).reverse()
  const ready =
    m.count >= 12 && m.rating.weight >= 9 && codes.length >= 6 && Object.keys(m.areas).length >= 3
  const established = Object.values(m.areas).filter((a) => a.weight >= 3)
  const r =
    established.length >= 3
      ? 0.66 * m.rating.value +
        (0.34 * established.reduce((n, a) => n + a.value, 0)) / established.length
      : m.rating.value
  const level: Level | undefined = ready ? (r < 3.65 ? 0 : r < 5.65 ? 1 : r < 7.65 ? 2 : 3) : undefined
  return { weak, strengths, check, emerging, level }
}
