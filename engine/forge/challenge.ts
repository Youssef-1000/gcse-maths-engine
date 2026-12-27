import { families } from './families.ts'
import type { Difficulty, Puzzle } from './types.ts'

const day = 86_400_000
export function ordinal(date: string) {
  return Math.round((Date.parse(date) - Date.UTC(2025, 0, 1)) / day) + 1
}

// Keep this calendar version stable if practice families are added. Interleave
// levels and separate structurally related tasks, including the two systems.
export const rotation = [
  'tickets', 'meet', 'square', 'shares', 'rows', 'cafe', 'temperature', 'angles', 'matches',
  'target', 'discount', 'rectangle', 'speed', 'reading', 'arena', 'triangle', 'taxis', 'crew',
  'sale', 'ages', 'path', 'consecutive', 'ratio', 'rates', 'border', 'packs', 'savings',
]

function hash(seed: number) {
  let x = Math.imul(seed ^ (seed >>> 16), 0x7feb352d)
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b)
  return (x ^ (x >>> 16)) >>> 0
}

export type Challenge = { puzzle: Puzzle; seed: number }
export function daily(date: string): Challenge {
  const offset = ordinal(date) - ordinal('2026-12-27')
  const id = rotation[((offset % rotation.length) + rotation.length) % rotation.length]
  const seed = hash(offset)
  return { puzzle: families.find(f => f.id === id)!.generate(seed), seed }
}

export function practice(level: Difficulty, id: string, previous: Challenge | undefined, seed: number): Challenge {
  const options = families.filter(f => f.difficulty === level && (!id || id === f.id))
  const fresh = options.filter(f => f.id !== previous?.puzzle.family)
  const pool = fresh.length ? fresh : options
  if (!pool.length) throw Error('Unknown practice family')
  const f = pool[hash(seed) % pool.length]
  for (let i = 0; i < 128; i++) {
    const next = hash(seed + i)
    const puzzle = f.generate(next)
    if (puzzle.story !== previous?.puzzle.story) return { puzzle, seed: next }
  }
  throw Error('No new variant for ' + f.id)
}

export function options({ puzzle, seed }: Challenge) {
  const choices = [...puzzle.distractors]
  if (hash(seed + 431) % 2) choices.reverse()
  choices.splice(hash(seed + 17) % 3, 0, puzzle.unknown)
  return choices
}

export type Mystery = {
  start: number
  length: number
  number: number
  clue: string
  tiles: number[]
  possible: number[]
}

// Hide one integer fact. There are deliberately several valid initial
// guesses. The comparison after a guess supplies the missing information.
export function mystery({ puzzle, seed }: Challenge): Mystery {
  // With decimal prices leave the pence visible, hiding only whole pounds.
  const facts = [...puzzle.story.matchAll(/(?<![\d./])\d+(?![\d/])/g)]
    .filter(m => Number(m[0]) > 0)
  const fact = facts.sort((a, b) => Number(b[0]) - Number(a[0]))[0]
  if (!fact) throw Error('A mystery needs a positive whole number in the story')
  const number = Number(fact[0])
  const step = number >= 1000 ? 25 : number >= 200 ? 5 : 1
  const offset = hash(seed + 107) % 8
  const first = number - Math.min(Math.floor((number - 1) / step), offset) * step
  const tiles = Array.from({ length: 8 }, (_, i) => first + step * i)
  const clues: { text: string; possible: number[] }[] = []
  function add(text: string, predicate: (n: number) => boolean) {
    const possible = tiles.filter(predicate)
    if (possible.includes(number) && possible.length >= 3 && possible.length <= 5)
      clues.push({ text, possible })
  }
  add('I’m an even number.', n => n % 2 === 0)
  add('I’m an odd number.', n => n % 2 === 1)
  for (const divisor of [3, 4, 5, 10, 25, 50]) {
    add('I’m a multiple of ' + divisor + '.', n => n % divisor === 0)
  }
  add('My last digit is less than 5.', n => n % 10 < 5)
  add('My last digit is at least 5.', n => n % 10 >= 5)
  if (puzzle.difficulty !== 'Starter') {
    add('Divide me by 3 and the remainder is ' + (number % 3) + '.', n => n % 3 === number % 3)
    const sum = (n: number) => [...String(n)].reduce((a, c) => a + Number(c), 0)
    add('My digits add up to an even number.', n => sum(n) % 2 === 0)
    add('My digits add up to an odd number.', n => sum(n) % 2 === 1)
  }
  const clue = clues[hash(seed + 76) % clues.length]
  return { start: fact.index, length: fact[0].length, number, tiles, clue: clue.text, possible: clue.possible }
}

export function remaining(m: Mystery, guesses: number[]) {
  if (!guesses.length) return m.tiles
  return m.possible.filter(n => guesses.every(g => g < m.number ? n > g : n < g))
}
