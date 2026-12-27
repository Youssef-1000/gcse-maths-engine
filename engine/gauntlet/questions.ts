import { random } from '../core.ts'
import { junior } from './junior.ts'
import { senior } from './senior.ts'
import type { Family, Question } from './types.ts'

export const families: Family[] = [...junior, ...senior]
const stages = Array.from({ length: 9 }, (_, i) => families.filter(f => f.grade === i + 1))
const mod = (n: number, base: number) => ((n % base) + base) % base

// Shuffle a complete round of a grade's topics. Keep the final slot stable
// while repairing an occasional collision at a boundary between two rounds.
function order(pool: Family[], round: number) {
  const shuffled = pool.slice()
  const pick = random(round * 37 + pool[0].grade * 41)
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = pick(0, i)
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

function identity(q: Question) {
  return JSON.stringify([q.prompt, q.formula, q.diagram])
}

// A topic with 24 possible diagrams should exhaust those before repeating,
// while a wider topic should keep changing for years. Build the deck only as
// far as today's slot. Cache seeds, never mutable questions or student data.
type Deck = { seeds: number[]; seen: Set<string>; draws: number; salt: number }
const decks = new Map<Family, Deck>()
function variant(f: Family, round: number) {
  let deck = decks.get(f)
  if (!deck) {
    deck = { seeds: [], seen: new Set(), draws: 0, salt: Math.imul(families.indexOf(f), 0x6a09e667) }
    decks.set(f, deck)
  }
  const { seeds, seen } = deck
  const limit = round < 0 ? 512 : Math.min(round + 1, 512)
  while (seeds.length < limit && deck.draws < 1024) {
    const seed = (Math.imul(++deck.draws, 0x9e3779b1) + deck.salt) >>> 0
    const key = identity(f.generate(seed))
    if (seen.has(key)) continue
    seeds.push(seed)
    seen.add(key)
  }
  if (seeds.length === 512 || deck.draws === 1024) seen.clear()
  const i = mod(round, seeds.length)
  const pass = Math.floor(round / seeds.length)
  if (pass === 0) return f.generate(seeds[i])
  // Reorder each half on subsequent passes. Keeping variants in their own
  // half prevents a quick repeat when moving from one pass to the next.
  const half = Math.floor(seeds.length / 2)
  const offset = i < half ? 0 : half
  const size = i < half ? half : seeds.length - half
  const shift = random(pass * 97 + offset)(0, size - 1)
  return f.generate(seeds[offset + mod(i - offset + shift, size)])
}

// The caller supplies the London calendar date. UTC midnight arithmetic here
// counts calendar days without depending on timezone or summer time offsets.
export function dailyQuestions(date: string): Question[] {
  const midnight = Date.parse(date + 'T00:00:00Z')
  if (!Number.isFinite(midnight) || new Date(midnight).toISOString().slice(0, 10) !== date)
    throw new RangeError('Expected a UK calendar date in YYYY-MM-DD format')
  const day = (midnight - Date.UTC(2026, 11, 27)) / 86_400_000
  return stages.map(pool => {
    const round = Math.floor(day / pool.length)
    const sequence = order(pool, round)
    if (sequence[0] === order(pool, round - 1).at(-1)) {
      ;[sequence[0], sequence[1]] = [sequence[1], sequence[0]]
    }
    return variant(sequence[mod(day, pool.length)], round)
  })
}

export function similarQuestion(q: Question, seed: number): Question {
  const f = families.find(f => f.id === q.family && f.grade === q.grade)
  if (!f) throw new RangeError('Unknown question family')
  const key = identity(q)
  for (let i = 0; i < 128; i++) {
    const next = f.generate((seed + i) >>> 0)
    if (identity(next) !== key) return next
  }
  throw new Error('No new variant for ' + f.id)
}
