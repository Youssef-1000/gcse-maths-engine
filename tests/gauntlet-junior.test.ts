import assert from 'node:assert/strict'
import test from 'node:test'
import { junior } from '../engine/gauntlet/junior.ts'
import { mark } from '../engine/gauntlet/mark.ts'
import { dailyQuestions, families, similarQuestion } from '../engine/gauntlet/questions.ts'
import type { Question } from '../engine/gauntlet/types.ts'
import { topicPaths } from '../src/topic-links.ts'

function visible(q: Question) {
  return JSON.stringify([q.prompt, q.formula, q.diagram])
}
function numbers(text: string) {
  return (text.match(/\d+/g) ?? []).map(Number)
}

// Work from the student's prompt, table or diagram. Check answers by
// substitution, reconstruction, enumeration or integer cross-products.
function verify(q: Question) {
  const p = numbers(q.prompt), f = numbers(q.formula ?? ''), d = q.diagram
  const [num, den = 1] = q.answer.replaceAll('−', '-').split('/').map(Number)
  const x = num / den
  switch (q.family) {
    case 'g1-subtract':
      assert.equal(x + f[1], f[0])
      break
    case 'g1-crates':
      assert.equal(x / p[0], p[1])
      break
    case 'g1-clock': {
      const [start, end] = q.prompt.match(/\d\d:\d\d/g)!.map(t => Date.parse('2026-03-29T' + t + ':00Z'))
      assert.equal(x * 60_000, end - start)
      assert.ok(x > 0 && x < 60)
      break
    }
    case 'g1-ribbon':
      assert.equal(Math.floor(x / 100), p[0])
      assert.equal(x % 100, p[1])
      break
    case 'g1-shaded':
      assert.ok(d?.kind === 'strip' && d.filled > 0 && d.filled < d.total)
      assert.equal(num * d.total, den * d.filled)
      break
    case 'g1-rounding':
      assert.equal(x % 10, 0)
      assert.ok(p[0] - x >= -5 && p[0] - x < 5)
      break
    case 'g1-operations':
      assert.equal((x - f[0]) / f[2], f[1])
      break
    case 'g1-bike-icons':
      assert.ok(d?.kind === 'pictogram')
      assert.equal(x / d.value, d.icons)
      break
    case 'g2-percent':
      assert.equal(100 * x, f[0] * f[1])
      break
    case 'g2-freezer':
      assert.ok(x < 0)
      assert.equal(x + p[1], p[0])
      break
    case 'g2-fraction-part':
      assert.equal(x * f[1], f[0] * f[2])
      break
    case 'g2-straight':
      assert.ok(d?.kind === 'angle' && d.degrees > 0 && d.degrees < 180)
      assert.equal(x + d.degrees, 180)
      break
    case 'g2-floor':
      assert.ok(d?.kind === 'rectangle')
      assert.equal(x / parseInt(d.width), parseInt(d.height))
      assert.equal(q.unit, 'm²')
      break
    case 'g2-marbles':
      assert.ok(x > 0 && x < 1)
      assert.equal(num * (p[0] + p[1]), den * p[0])
      break
    case 'g2-book-bars':
      assert.ok(d?.kind === 'bars' && d.counts.every(n => n > 0 && n % d.step === 0 && n <= d.step * 8))
      assert.equal(d.counts[0] + x, d.counts[2])
      break
    case 'g2-one-step':
      assert.equal(x / f[0], f[1])
      break
    case 'g3-prize':
      assert.equal((p[0] - x) * p[2], x * p[1])
      break
    case 'g3-substitution':
      assert.match(q.prompt, /a = −\d/)
      assert.equal(x + f[0] * p[1], (-p[0]) ** 2)
      break
    case 'g3-brackets':
      assert.equal(f[0] * (x + f[1]), f[2])
      break
    case 'g3-quiz-mean':
      assert.equal((x + p[1] + p[2]) / 3, p[0])
      break
    case 'g3-unlike':
      assert.equal(num * f[1] * f[3], den * (f[0] * f[3] + f[2] * f[1]))
      break
    case 'g3-sale-price':
      assert.equal(100 * x, p[0] * (100 - p[1]))
      break
    case 'g3-cut-out':
      assert.ok(d?.kind === 'corner' && d.width > d.cutWidth && d.height > d.cutHeight)
      // Partition the L into two rectangles instead of subtracting the corner.
      assert.equal(x, d.height * (d.width - d.cutWidth) + d.cutWidth * (d.height - d.cutHeight))
      break
    case 'g3-clubs': {
      assert.ok(d?.kind === 'table')
      const table = d.rows.slice(1).map(row => row.slice(1).map(c => c === '?' ? x : Number(c)))
      assert.equal(d.rows[2][1], '?')
      for (const [a, b, total] of table) assert.equal(a + b, total)
      for (let j = 0; j < 3; j++) assert.equal(table[0][j] + table[1][j], table[2][j])
      break
    }
    case 'g4-both-sides':
      assert.notEqual(f[0], f[2])
      assert.equal(f[0] * x + f[1], f[2] * x + f[3])
      break
    case 'g4-ladder': {
      assert.ok(d?.kind === 'triangle' && x > 0)
      const [base, height, hyp] = [d.base, d.height, d.hypotenuse].map(s => s === '?' ? x : parseInt(s))
      assert.equal(base ** 2 + height ** 2, hyp ** 2)
      assert.ok(base + height > hyp)
      break
    }
    case 'g4-cycling':
      assert.equal((p[1] * 60 + p[2]) * x, 60 * p[0])
      assert.ok(p[2] > 0 && p[2] < 60)
      break
    case 'g4-linear-pattern': {
      const [a, b] = q.answer.replaceAll('−', '-').replaceAll(' ', '').split('n').map(Number)
      const terms = q.formula!.replaceAll('−', '-').match(/-?\d+/g)!.map(Number)
      assert.equal(q.variable, 'n')
      terms.forEach((value, i) => assert.equal(a * (i + 1) + b, value))
      break
    }
    case 'g4-bus-times':
      for (let minute = 1; minute <= x; minute++)
        assert.equal(minute % p[0] === 0 && minute % p[1] === 0, minute === x)
      break
    case 'g4-integer-bound': {
      const rhs = Number(q.formula!.split('<')[1].replace('−', '-'))
      assert.ok(f[0] * x - f[1] < rhs)
      assert.ok(f[0] * (x + 1) - f[1] >= rhs)
      break
    }
    case 'g4-tent':
      assert.equal(x * 2, p[0] * p[1] * p[2])
      assert.equal(q.unit, 'm³')
      break
    case 'g4-weighted': {
      assert.ok(d?.kind === 'table')
      const scores = d.rows[0].slice(1).flatMap((score, i) => Array<number>(Number(d.rows[1][i + 1])).fill(Number(score)))
      assert.equal(x, scores.reduce((s, v) => s + v, 0) / scores.length)
      break
    }
    default:
      assert.fail('Add an independent check for ' + q.family)
  }
}

test('Grade 1–4 Gauntlet maths and support links match each visible question', () => {
  const paths = new Set(topicPaths.values())
  for (let grade = 1; grade <= 4; grade++) assert.ok(junior.filter(f => f.grade === grade).length >= 8)
  for (const family of junior) {
    const seen = new Set<string>()
    for (let seed = 0; seed < 4096; seed++) {
      const q = family.generate(seed)
      try {
        verify(q)
        seen.add(visible(q))
        if (seed < 64) {
          assert.deepEqual(family.generate(seed), q)
          assert.equal(q.family, family.id)
          assert.equal(q.grade, family.grade)
          assert.ok(paths.has('topics/' + q.slug + '/'))
          assert.ok(q.steps.length >= 2 && q.steps.every(s => s.trim()))
          assert.doesNotMatch(JSON.stringify(q), /undefined|NaN|Infinity/)
          assert.equal(mark(q, q.answer), 'correct')
        }
      } catch (error) {
        throw new Error(`${family.id} seed ${seed}: ${JSON.stringify(q)}`, { cause: error })
      }
    }
    assert.ok(seen.size >= 20, family.id)
  }
})

test('daily Gauntlet is stable, round-balanced and avoids recent repeats over six years', () => {
  assert.equal(new Set(families.map(f => f.id)).size, families.length)
  const first = dailyQuestions('2026-12-27')
  assert.equal(first[0].family, 'g1-subtract')
  const history = new Map<string, string[]>()
  const counts = new Map<string, number>()
  let previous: Question[] = []
  for (let day = 0; day < 2192; day++) {
    const date = new Date(Date.UTC(2026, 11, 27 + day)).toISOString().slice(0, 10)
    const game = dailyQuestions(date)
    assert.equal(game.length, 9)
    game.forEach((q, i) => {
      assert.equal(q.grade, i + 1)
      assert.notEqual(q.family, previous[i]?.family)
      counts.set(q.family, (counts.get(q.family) ?? 0) + 1)
      const recent = history.get(q.family) ?? []
      assert.ok(!recent.includes(visible(q)), date + ' ' + q.family)
      history.set(q.family, [...recent.slice(-3), visible(q)])
    })
    previous = game
  }
  for (const f of families) {
    const expected = 2192 / families.filter(other => other.grade === f.grade).length
    assert.ok(Math.abs((counts.get(f.id) ?? 0) - expected) < 1, f.id)
  }
  assert.deepEqual(dailyQuestions('2026-12-27'), first)
  for (const date of ['2026-03-29', '2026-10-25', '2028-02-29']) {
    assert.deepEqual(dailyQuestions(date), dailyQuestions(date))
  }
  for (const date of ['2027-02-29', '2026-99-31', '2027-01-01T04:30:00Z', ''])
    assert.throws(() => dailyQuestions(date), RangeError)
})

test('same-topic practice rerolls the parameters and preserves the difficulty', () => {
  for (const f of families) {
    const q = f.generate(0)
    const next = similarQuestion(q, 0)
    assert.equal(next.family, q.family)
    assert.equal(next.grade, q.grade)
    assert.equal(next.slug, q.slug)
    assert.notEqual(visible(next), visible(q))
    assert.deepEqual(similarQuestion(q, 0), next)
  }
})
