import test from 'node:test'
import assert from 'node:assert/strict'
import {
  generate,
  daily,
  isCorrect,
  diagnostic,
  recommend,
  topics,
  challenges,
  type Question,
} from '../engine/index.ts'
import { registry } from '../src/resources.ts'

test('exact numeric marking and invalid input', () => {
  for (const value of ['1/2', ' 2 / 4 ', '0.500', '.5', '+.5']) assert.ok(isCorrect('0.5', value))
  for (const value of ['', ' ', '0/0', '1/0', 'Infinity', 'NaN', '1e3', '1 + 2', '½', '0x10'])
    assert.ok(!isCorrect('0', value))
  assert.ok(isCorrect('-3/2', '−1.5'))
  assert.ok(!isCorrect('1/3', '0.3333333333333333'))
  assert.ok(!isCorrect('1', '1.00000000000000000000001'))
})

test('diagnostic answer key, score boundaries and challenges', () => {
  assert.deepEqual(
    diagnostic.map((q) => q.answer),
    ['9', '15', '14', '40', '8', '45', '120', '10', '1/3', '27', '10', '90'],
  )
  assert.deepEqual(
    Array.from({ length: 13 }, (_, i) => recommend(i)),
    [0, 0, 0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3],
  )
  for (const invalid of [-1, 13, 1.5, NaN]) assert.throws(() => recommend(invalid))
  for (const t of topics) assert.equal(diagnostic.filter((q) => q.topic === t).length, 2)
  assert.deepEqual(
    challenges.flat().map((q) => q.answer),
    ['2', '18', '4', '12', '6', '25', '75', '72.25', '15/28', '83', '500', '6'],
  )
})

test('seeded, balanced sessions and calendar rotation', () => {
  const set = generate(topics, 2, 12, 77)
  assert.deepEqual(set, generate(topics, 2, 12, 77))
  assert.deepEqual(
    set.map((q) => q.topic),
    [...topics, ...topics],
  )
  const today = daily(1, '2028-02-29')
  assert.equal(new Set(today.map((q) => q.topic)).size, 5)
  assert.deepEqual(today, daily(1, '2028-02-29'))
  assert.notDeepEqual(today, daily(1, '2028-03-01'))
  assert.throws(() => generate([], 0, 2, 42))
  for (const invalid of [-1, 0, 0.1, 21]) assert.throws(() => generate(topics, 0, invalid, 1))
})

// Derive values from the student-facing prompts. Check by substitution, inverse
// operations and counts, without using the generator's private parameters.
function verify({ prompt, answer, topic, level, steps }: Question) {
  const [num, den = 1] = answer.split('/').map(Number)
  const x = num / den
  const [a, b, c, d, e] = (prompt.match(/-?\d+/g) ?? []).map(Number)
  const close = (lhs: number, rhs: number) =>
    assert.ok(Math.abs(lhs - rhs) < 1e-8, prompt + ' → ' + answer)
  assert.ok(steps.length >= 2)
  switch (topic) {
    case 'percentages':
      if (level === 0) close(100 * x, a * b)
      if (level === 1) close(x - a, (a * b) / 100)
      if (level === 2) close(x - (x * b) / 100, a)
      if (level === 3) close(x, a - b - (a * b) / 100)
      break
    case 'equations': {
      if (level === 0) close(x + a, b)
      if (level === 1) close(a * x - b, c)
      if (level === 2) close(a * (x + b), d === undefined ? x + c : c * x + d)
      if (level === 3) {
        const match = prompt.match(/²(?: ([+−]) (\d*)x)? − (\d+)/)!
        const coefficient = match[1] ? (match[1] === '+' ? 1 : -1) * Number(match[2] || 1) : 0
        close(a * x * x + coefficient * x, Number(match[3]))
        assert.ok(x > 0)
      }
      break
    }
    case 'ratio':
      if (level === 0) close((a - x) / x, b / c)
      if (level === 1) close((x - c) / (x + c), a / b)
      if (level === 2) close((2 * x - c) / x, a / b)
      if (level === 3) close(x * c * c, b * a * a)
      break
    case 'measures':
      if (level === 0) close(x, a * b)
      if (level === 1) close((2 * x) / c, a + b)
      if (level === 2) close(Math.hypot(x, b), a)
      if (level === 3) close((x / c) ** 3, (b / a) ** 2)
      break
    case 'probability': {
      const total = a + b
      if (level === 0) close(1 - x, b / total)
      if (level === 1) close(c - x, (c * b) / total)
      if (level >= 2) {
        let possible = 0,
          bothRed = 0
        for (let i = 0; i < total; i++)
          for (let j = i + 1; j < total; j++) {
            if (level === 2 || i < a) possible++
            if (j < a) bothRed++
          }
        close(x, bothRed / possible)
      }
      break
    }
    case 'averages':
      if (level === 0) close(x, Math.max(a, b, c, d, e) - Math.min(a, b, c, d, e))
      if (level === 1) close((x + b + c + d) / 4, a)
      if (level === 2) close(a * (b - x), c * (x - d))
      if (level === 3) close((a * b + x * c) / (a + x), d)
  }
}

for (const topic of topics)
  test(`independent maths checks for ${topic} at all four levels`, () => {
    for (const level of [0, 1, 2, 3] as const)
      for (let seed = 0; seed < 50; seed++) {
        const set = generate([topic], level, 20, seed)
        assert.equal(new Set(set.map((q) => q.prompt)).size, 20)
        set.forEach(verify)
      }
  })

test('external resources have unique HTTPS destinations and attribution', () => {
  assert.equal(new Set(registry.map((r) => r.url)).size, registry.length)
  for (const r of registry) {
    assert.equal(new URL(r.url).protocol, 'https:')
    assert.ok(r.attribution && r.terms && r.topic && r.difficulty)
  }
})

test('daily rotation requires a real calendar date', () => {
  for (const date of ['2025-02-29', '2025-13-01', '2025-04-31', '20251230', '2025-2-3', ''])
    assert.throws(() => daily(0, date), RangeError)
  assert.equal(daily(0, '2000-02-29').length, 5)
  assert.throws(() => daily(0, '2100-02-29'), RangeError)
})
