export const topics = [
  'percentages',
  'equations',
  'ratio',
  'measures',
  'probability',
  'averages',
] as const
export type Topic = (typeof topics)[number]
export type Level = 0 | 1 | 2 | 3

export function gradeLevel(grade: number): Level {
  return grade <= 3 ? 0 : grade <= 5 ? 1 : grade <= 7 ? 2 : 3
}

export type Question = {
  topic: Topic
  level: Level
  prompt: string
  unit?: string
  answer: string
  steps: string[]
}

export function gcd(a: number, b: number): number {
  return b ? gcd(b, a % b) : a
}

export function fraction(a: number, b: number) {
  const divisor = gcd(a, b)
  return b === divisor ? String(a / b) : `${a / divisor}/${b / divisor}`
}

// Compare rational numbers exactly. Never evaluate a student's input as code.
function rational(value: string) {
  const clean = value
    .trim()
    .replace('−', '-')
    .replace(/\s*\/\s*/, '/')
  if (clean.length > 40 || !/^[+-]?(?:\d+\/\d+|\d+(?:\.\d*)?|\.\d+)$/.test(clean)) return
  const [whole, rest = ''] = clean.split(/[./]/)
  const numerator = BigInt(clean.includes('/') ? whole : whole + rest)
  const denominator = clean.includes('/') ? BigInt(rest) : 10n ** BigInt(rest.length)
  if (denominator) return [numerator, denominator]
}

export function isNumberAnswer(value: string) {
  return !!rational(value)
}

export function isCorrect(answer: string, input: string) {
  const a = rational(answer)
  const b = rational(input)
  return !!a && !!b && a[0] * b[1] === a[1] * b[0]
}

// Seeded 32-bit integer mixer. The same seed always reproduces the same set.
export function random(seed: number) {
  return (min: number, max: number) => {
    seed = (seed + 0x6d2b79f5) >>> 0
    let t = Math.imul(seed ^ (seed >>> 15), seed | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    const value = ((t ^ (t >>> 14)) >>> 0) / 2 ** 32
    return min + Math.floor(value * (max - min + 1))
  }
}
export type PickInt = ReturnType<typeof random>
export type Generator = (level: Level, pick: PickInt) => Omit<Question, 'level' | 'topic'>
