import type { Difficulty, Family, Puzzle } from '../types.ts'

type Content = Omit<Puzzle, 'family' | 'difficulty' | 'equations' | 'answers' | 'units'>
type Single = Content & { equation: string; answer: number | string; unit: string }
type Pair = Content & { equations: [string, string]; answers: [number, number]; unit: string }
type Build = (pick: (low: number, high: number) => number, seed: number) => Single | Pair

// A family is a pure function of an integer seed. Keep sampling local to the
// selected family so changing another family cannot change today's numbers.
export function family(id: string, name: string, difficulty: Difficulty, build: Build): Family {
  return {
    id, name, difficulty,
    generate(seed) {
      if (!Number.isSafeInteger(seed)) throw new RangeError('Choose an integer puzzle seed.')
      let state = seed >>> 0
      function pick(low: number, high: number) {
        if (!Number.isInteger(low) || !Number.isInteger(high) || high < low)
          throw new RangeError('Invalid parameter range in ' + id)
        // Mulberry32. Inclusive endpoints, with identical behaviour in Node and browsers.
        state = (state + 0x6d2b79f5) >>> 0
        let z = state
        z = Math.imul(z ^ (z >>> 15), z | 1)
        z ^= z + Math.imul(z ^ (z >>> 7), z | 61)
        return low + Math.floor((((z ^ (z >>> 14)) >>> 0) / 4294967296) * (high - low + 1))
      }
      const result = build(pick, seed)
      if ('equation' in result) {
        const { equation, answer, unit, ...content } = result
        return { ...content, family: id, difficulty, equations: [equation], answers: [String(answer)], units: [unit] }
      }
      const { answers, unit, ...content } = result
      return { ...content, family: id, difficulty, answers: answers.map(String), units: [unit, unit] }
    },
  }
}

// Work with whole pence for currency calculations. Only format at the end.
export function cash(pence: number) {
  return '£' + (pence / 100).toFixed(pence % 100 ? 2 : 0)
}
