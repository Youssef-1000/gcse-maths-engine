import test from 'node:test'
import assert from 'node:assert/strict'
import { families } from '../engine/forge/families.ts'
import { verifyEquationShape, verifySeed, verifySteps } from './forge-checks.ts'
import { expectedFromStory, verifyStory } from './forge-oracle.ts'

test('Equation Forge has unique families and a reproducible introduction', () => {
  assert.equal(new Set(families.map(f => f.id)).size, families.length)
  assert.equal(new Set(families.map(f => f.name)).size, families.length)
  const tickets = families.find(f => f.id === 'tickets')!.generate(0)
  assert.deepEqual(tickets.equations, ['3x+4=31'])
  assert.deepEqual(tickets.answers, ['9'])
  assert.equal(tickets.units[0], '£')
})

for (const family of families) {
  test('Equation Forge independently verifies ' + family.id, () => {
    const stories = new Set<string>()
    for (const seed of [0, 1, 2, 3, 5, 13, 42, 97, 255, 2026, 4095, 65536, 0x7fffffff, 0xffffffff]) {
      const q = verifySeed(family, seed)
      assert.deepEqual(family.generate(seed), q)
      stories.add(q.story)
    }
    assert.ok(stories.size > 1)
    for (const seed of [NaN, 1.5, Infinity, Number.MAX_SAFE_INTEGER + 1])
      assert.throws(() => family.generate(seed), RangeError)
  })
}

test('the story checker catches impossible, ambiguous and mismatched puzzles', () => {
  const bad = [
    ['tickets', '3 tickets and a £4 fee total £5.'], // fractional penny
    ['triangle', 'The top angle is 200°.'],
    ['taxis', 'From £2 plus £3 a mile or £5 plus £3 a mile.'], // parallel
    ['taxis', 'From £2 plus £3 a mile or £2 plus £3 a mile.'], // coincident
    ['rows', 'Start at 3, add 4 and finish on 10.'],
    ['reading', 'Read 1/2 then 1/2, with 8 pages left.'],
    ['matches', 'A single round robin has 8 matches.'],
    ['crew', '4 workers, 5 days and a reduction of 6 days.'],
    ['cafe', '2 and 3 items for £12, or 4 and 6 for £24.'], // rank deficient
    ['arena', '£4, £6, 20 tickets, £85.'], // impossible integer counts
    ['unknown', 'An unsupported puzzle.'],
  ]
  for (const [family, story] of bad)
    assert.throws(() => expectedFromStory({ family, story }), story)
  const sample = families.find(f => f.id === 'tickets')!.generate(0)
  assert.throws(() => verifyStory({ ...sample, answers: ['8'] }))
  assert.throws(() => verifyStory({ ...sample, units: ['km'] }))
  assert.throws(() => verifyStory({ ...sample, distractors: [sample.unknown, 'A seat'] }))
  const lockers = families.find(f => f.id === 'consecutive')!.generate(0)
  assert.throws(() => verifyStory({ ...lockers, interpretation: lockers.answers[0] + ', then 3 and 4.' }))
})

test('the canonical model must determine a unique contextual answer', () => {
  assert.throws(() => verifyEquationShape({ family: 'tickets', equations: ['x+9=x+9'] }))
  assert.throws(() => verifyEquationShape({ family: 'rectangle', equations: ['(x-2)(x-4)=0'] }))
  assert.throws(() => verifyEquationShape({ family: 'arena', equations: ['x+y=50', '4x+4y=200'] }))
})

test('worked calculations must preserve every equality and both quadratic roots', () => {
  const tickets = families.find(f => f.id === 'tickets')!.generate(0)
  assert.throws(() => verifySteps({ ...tickets, steps: ['x = (31 − 3) ÷ 3 = 9.'] }))
  const plot = families.find(f => f.id === 'rectangle')!.generate(0)
  assert.throws(() => verifySteps({ ...plot, steps: ['(x − ' + plot.answers[0] + ')(x + 99) = 0.'] }))
})
