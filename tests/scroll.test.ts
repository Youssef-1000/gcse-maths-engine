import assert from 'node:assert/strict'
import test from 'node:test'
import { bank, check, type Card } from '../engine/scroll/bank.ts'
import { facts } from '../engine/scroll/recall.ts'
import {
  empty,
  draw,
  observe,
  plan,
  variant,
  target,
  area,
  expected,
  type Model,
} from '../engine/scroll/model.ts'
import { random } from '../engine/core.ts'
import { prerequisites } from '../src/prerequisites.ts'
import { gcseByCode } from '../src/maths-genie.ts'
import { catalogue } from '../src/exercise-catalogue.ts'
import { families } from '../engine/gauntlet/questions.ts'
import { topicPaths } from '../src/topic-links.ts'

// Work from displayed quantities rather than generator parameters.
// The shared families have independent oracles in the Gauntlet suites.
function verify(id: string, q: Card) {
  const str = (s: string) => s.replaceAll('−', '-')
  const nums = (s: string) => [...s.matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]))
  const [a, b, c] = nums(q.prompt),
    [x, y, z] = nums(q.formula ?? '')
  const ans = str(q.answer)
  const [r, t, u, v] = nums(ans)
  const close = (actual: number, wanted: number) =>
    assert.ok(Math.abs(actual - wanted) < 1e-8, id + ' ' + JSON.stringify(q))
  const numeric = () =>
    ans
      .split('/')
      .map(Number)
      .reduce((n, d) => n / d)
  switch (id) {
    case 'journey':
      return close(r, q.graph!.run)
    case 'slope':
      return close(numeric() * q.graph!.run, q.graph!.rise)
    case 'discount':
      return close(r * t, a - (a * b) / 100)
    case 'reverse':
      close(b / r, Math.round(b / r))
      return close((b / r) * (1 + a / 100), b)
    case 'equation':
      return assert.equal(ans, a + 'x + ' + b + ' = ' + c)
    case 'expand':
      return close(Number(ans), x * (0 - y))
    case 'equal':
      return assert.equal(ans, 'Subtract ' + y + ' on both sides')
    case 'midpoint':
      return close((Number(ans) - x) / 2, z)
    case 'ratio':
      return close(r, b + c)
    case 'per-cent':
      return close(r * 100, a)
    case 'proportion':
      return assert.equal(ans, 'Divide by ' + a)
    case 'polygon':
      return close(r * a, 360)
    case 'boundary':
      return assert.equal(Math.round(r), a + 1)
    case 'chance':
      return close(r + a, 1)
    case 'sample':
      return assert.equal(ans, 'The values tend to rise together')
    case 'median':
      return close(r, nums(q.formula!).sort((i, j) => i - j)[2])
    case 'frequency':
      return close(r / c, (a + b) / 2)
    case 'tree':
      return close(numeric() * (a + b - 1), a - 1)
    case 'line':
      return close(a * b + numeric(), c)
    case 'quad':
      return assert.equal(ans, x + ' and -' + y)
    case 'index':
      return close(2 ** r, 2 ** x * 2 ** y)
    case 'increase':
      return close(100 - r, (100 + a) * (1 - a / 100))
    case 'similar':
      return close(Math.cbrt(r) ** 2, a)
    case 'histogram':
      return close(r / (b - a), c)
    case 'perpendicular':
      return close(numeric() * x, -1)
    case 'factor':
      return close((11 - y) * (11 + r), 121 - x)
    case 'inverse':
      return close(x * ((11 + r) / t) - y, 11)
    case 'surd':
      return close(r * r * y, x)
    case 'bounds':
      return close(r / t, (a + 0.5) / (b - 0.5))
    case 'circle':
      return close(r, a)
    case 'complete':
      return close(z * z + numeric(), y)
    case 'speed':
      return close((r * (t + u)) / v, a * c + ((b - a) * c) / 2)
    case 'shift':
      return close(2 * numeric() + y, a)
    case 'second':
      return close(r * (9 - 2 * 4 + 1), a)
    case 'touch':
      return close(r, 4 * x)
    case 'vectors':
      return close((1 - numeric()) / numeric(), a / b)
    case 'probability-eq':
      return assert.equal(ans, 'n/(n+' + a + ') × (n-1)/(n+' + (a - 1) + ')')
    case 'tangent':
      return close((numeric() * b) / a, -1)
    case 'coordinates':
      return close(Number(ans), -a)
    case 'estimate':
      return close(r * t, Math.round(x) * Math.round(y / 10) * 10)
    case 'linear':
      return assert.equal(ans, a + 'x + ' + b)
    case 'standard':
      return close(x * 10 ** z, nums(q.formula!)[3] * 10 ** r)
    case 'scale':
      return close(c / b, r)
    case 'inequality':
      return assert.equal(ans, 'x < -' + y / x)
    case 'difference':
      return close((23 - r) * (23 + t), 529 - x)
    case 'venn':
      return close(r + c, a + b)
    case 'boxplot':
      return close(r + a, c)
    case 'quadratic':
      return close(r - (x / 2) ** 2, 0)
    case 'functions':
      return close(r, x * (a + y))
    case 'triangle-area':
      return close(r, 0.5 * a * b * Math.sin((Math.PI * c) / 180))
    default:
      throw Error('Missing oracle ' + id)
  }
}
test('GCSE topics, marking, distractors and 91,136 reproducible question instances', () => {
  const ids = new Set(bank.map((f) => f.id))
  assert.equal(ids.size, bank.length)
  const distinct = new Set<string>()
  for (const f of bank) {
    assert.ok(
      gcseByCode.has(f.code) && prerequisites[f.code] && catalogue.some((q) => q.topic === f.code),
    )
    const original = families.find((t) => t.id === f.id)
    if (original) assert.equal(topicPaths.get(f.code), 'topics/' + original.generate(1).slug + '/')
    for (let i = 0; i < 1024; i++) {
      const card = f.make(i)
      assert.equal(check(card, card.answer), 'correct')
      assert.ok(card.reason.length > 10)
      if (!original) verify(f.id, card)
      if (card.options) {
        assert.equal(new Set(card.options).size, 4)
        assert.deepEqual(
          card.options.filter((a) => check(card, a) === 'correct'),
          [card.answer],
        )
      }
      distinct.add(variant(f, i))
    }
  }
  assert.ok(distinct.size > 14000)
})
test('Recall has valid tiers, exact values, equivalent notation and no duplicate answers', () => {
  assert.equal(facts.length, 90)
  assert.equal(facts.filter((f) => !f.higher).length, 64)
  assert.equal(new Set(facts.map((f) => f.id)).size, facts.length)
  for (const f of facts) {
    assert.ok(f.reason && gcseByCode.has(f.code))
    if (!f.higher) assert.ok(gcseByCode.get(f.code)!.grade <= 5)
    if (f.flash) assert.ok(f.answer && !f.options && !f.pieces)
    else if (f.pieces) assert.equal(f.pieces.join(' '), f.answer)
    else assert.equal(check(f, f.answer), 'correct')
    if (f.options) assert.equal(new Set(f.options).size, 4)
    const trig = f.id.match(/^(sin|cos|tan)(\d+)$/)
    if (trig) {
      const value: Record<string, number> = {
        '½': 0.5,
        '√2/2': Math.sqrt(0.5),
        '√3/2': Math.sqrt(0.75),
        '√3/3': Math.sqrt(1 / 3),
        '√3': Math.sqrt(3),
      }
      const expected = Math[trig[1] as 'sin' | 'cos' | 'tan']((Number(trig[2]) * Math.PI) / 180)
      assert.ok(Math.abs(expected - (value[f.answer] ?? Number(f.answer))) < 1e-8)
    }
  }
  for (const excluded of [
    'disc',
    'rim',
    'trapezium',
    'circumference',
    'hypotenuse',
    'union',
    'quad',
    'conditional',
    'sine',
    'cosine',
    'sin-area',
    'ratio-sin',
    'ratio-cos',
    'ratio-tan',
    'prism',
    'compound',
  ])
    assert.ok(!facts.some((f) => f.id === excluded))
  const triangle = facts.find((f) => f.id === 'triangle')!
  for (const v of ['0.5bh', '½ × b × h', 'b × h ÷ 2', 'hb/2'])
    assert.equal(check(triangle, v), 'correct')
  assert.equal(check(triangle, 'bh'), 'wrong')
  assert.equal(check(triangle, '*bh'), 'invalid')
})
test('no guessing a level from a short session, skips and isolated misses', () => {
  let m = empty()
  const one = (hit: boolean | null) => observe(m, 'feed', { id: 'discount', seed: m.turn }, hit, 0)
  m = one(null)
  assert.equal(m.count, 0)
  m = one(true)
  assert.ok(m.rating.weight < 1)
  m = one(false)
  assert.deepEqual(plan(m).weak, [])
  assert.deepEqual(plan(m).check, ['3.8'])
  m = one(false)
  assert.deepEqual(plan(m).weak, ['3.8'])
  assert.equal(plan(m).level, undefined)
  for (let i = 0; i < 15; i++) m = one(true)
  assert.deepEqual(plan(m).strengths, ['3.8'])
  assert.equal(plan(m).level, undefined)
})
test('adaptive feed separates strands, stretches confident learners and revisits gaps', () => {
  const levels: number[] = []
  for (const ability of [1, 4, 6, 9, 'mixed'] as const) {
    let sum = 0
    for (let seed = 1; seed <= 8; seed++) {
      const rand = random(seed)
      let m = empty()
      for (let i = 0; i < 100; i++) {
        const d = draw(m, 'feed', seed, 0, prerequisites)
        const q = bank.find((f) => f.id === d.id)!
        assert.ok(!m.variants.includes(variant(q, d.seed)))
        const hit =
          ability === 'mixed'
            ? ['Algebra', 'Graphs'].includes(area(q.code))
            : rand(1, 1000) <= expected(ability, q.difficulty) * 1000
        m = observe(m, 'feed', d, hit, 0)
        if (i === 49) assert.notEqual(plan(m).level, undefined)
      }
      if (ability === 'mixed') {
        assert.ok(target(m, '3.14') > target(m, '3.8') + 2)
        assert.ok(plan(m).weak.length)
        assert.ok(plan(m).weak.every((c) => !['Algebra', 'Graphs'].includes(area(c))))
      } else sum += m.rating.value
    }
    if (typeof ability === 'number') levels.push(sum / 8)
  }
  assert.ok(
    levels.every((n, i) => i === 0 || n > levels[i - 1] + 0.9),
    levels.join(),
  )
})
test('retrieval schedule respects tier boundaries and recycles misses sooner', () => {
  for (const tier of ['Foundation', 'Higher'] as const) {
    let m: Model = empty()
    const seen = new Set<string>()
    for (let i = 0; i < 90; i++) {
      const d = draw(m, tier, 721, 0)
      const fact = facts.find((f) => f.id === d.id)!
      if (tier === 'Foundation') assert.equal(fact.higher, false)
      assert.ok(!m.recent.slice(-4).includes(d.id))
      const miss = observe(m, tier, d, false, 0)
      m = observe(m, tier, d, true, 0)
      assert.ok(miss.seen[d.id].due < m.seen[d.id].due)
      seen.add(d.id)
    }
    assert.ok(seen.size >= 40)
    assert.equal(
      [...seen].some((id) => facts.find((f) => f.id === id)?.higher),
      tier === 'Higher',
    )
  }
})

test('fixed levels keep the first question, retries and stretch questions inside the grade band', () => {
  const bands = [[1, 3], [4, 5], [6, 7], [8, 9]]
  for (const [low, high] of bands) {
    const pool = bank.filter(item => item.difficulty >= low && item.difficulty <= high)
    let model = empty()
    for (let i = 0; i < 60; i++) {
      const question = draw(model, 'feed', 47, i, prerequisites, pool)
      assert.ok(pool.some(item => item.id === question.id))
      model = observe(model, 'feed', question, i % 8 < 4, i)
    }
  }
})
