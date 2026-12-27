import assert from 'node:assert/strict'
import test from 'node:test'
import { junior } from '../engine/gauntlet/junior.ts'
import { mark } from '../engine/gauntlet/mark.ts'
import { senior } from '../engine/gauntlet/senior.ts'
import type { Question } from '../engine/gauntlet/types.ts'
import { topicPaths } from '../src/topic-links.ts'

function question(id: string) {
  return senior.find(f => f.id === id)!.generate(0)
}

test('numeric Gauntlet answers require a value, never a copied calculation', () => {
  const q = { ...question('g5-slope'), answer: '−3/4' }
  for (const raw of ['−3/4', '-6 / 8', '−9÷12', ' -.75 ', '−0.750', '−3⁄4'])
    assert.equal(mark(q, raw), 'correct', raw)
  for (const raw of ['3/4', '-0.75000000000001', '-1', '+0.75', '0/3'])
    assert.equal(mark(q, raw), 'wrong', raw)
  for (const raw of [
    '', ' ', '.', '-', '1/', '−/4', '-0.7.5', '−3/0', '0/0', 'x', '1 / / 2', '1/2/3', '2 3/4',
    '-7+6.25', '5 × 4', '3 − 4', '(2−5)/4', '£3', '75%', '1e100', 'Infinity', 'NaN', '1'.repeat(1e5),
  ]) assert.equal(mark(q, raw), 'invalid', raw)
  const solve = question('g5-eliminate')
  assert.equal(mark(solve, 'X = ' + solve.answer), 'correct')
  assert.equal(mark(solve, 'y = ' + solve.answer), 'invalid')
})

test('optional answer labels match the requested quantity and preserve the marking rules', () => {
  const labels = [
    ['g2-one-step', 'x'], ['g3-brackets', 'x'], ['g4-both-sides', 'x'], ['g4-integer-bound', 'x'],
    ['g5-eliminate', 'x'], ['g5-sector', 'k'], ['g6-enlarge', 'x'], ['g6-perpendicular', 'y'],
    ['g7-surd', 'a'], ['g7-fractions', 'x'], ['g7-cosine', 'n'], ['g7-inverse', 'T'],
    ['g8-minimum', 'y'], ['g8-vector', 'u + v'], ['g8-tangent', 'OT'], ['g8-reflections', 'u+v'],
    ['g9-touch', 'm'], ['g9-bag', 'n'], ['g9-cone', 'k'],
  ]
  for (const [id, label] of labels) {
    const q = [...junior, ...senior].find(f => f.id === id)!.generate(17)
    assert.equal(mark(q, ' ' + label + ' = ' + q.answer), 'correct', id)
    assert.equal(mark(q, label.toUpperCase() + '=' + q.answer), 'correct', id)
    assert.equal(mark(q, label + '=' + (q.variable ? 'x' : '1234567')), 'wrong', id)
    for (const invalid of [(label === 'x' ? 'y' : 'x') + '=' + q.answer, label + '==1', label + '=', label + '=1/0'])
      assert.equal(mark(q, invalid), 'invalid', id + ' ' + invalid)
  }
  assert.equal(mark(question('g6-perpendicular'), 'y=2−3(x−2)'), 'correct')
  assert.equal(mark(question('g7-surd'), 'b=2'), 'invalid')
  assert.equal(mark(question('g8-vector'), 'u=2'), 'invalid')
  assert.equal(mark(question('g9-bag'), 'n=3+3'), 'invalid')
  for (const id of ['g5-garden', 'g7-compose', 'g8-sequence']) {
    const q = question(id)
    assert.equal(mark(q, q.variable + '=' + q.answer), 'invalid')
  }
})

test('algebraic answers use exact polynomial equivalence and reject unsupported syntax', () => {
  const q = { ...question('g5-garden'), answer: '2x² + 7x + 3' }
  for (const raw of ['(2x+1)(x+3)', '3+7x+2X^2', '2×(x+0.5)(x+3)', '(4x²+14x+6)/2'])
    assert.equal(mark(q, raw), 'correct', raw)
  for (const raw of ['(2x−1)(x+3)', '2x²+7x+3.00000000001', '2x+10', 'x²+2x+3'])
    assert.equal(mark(q, raw), 'wrong', raw)
  for (const raw of [
    '1', '3/4', 'y+3', 'x=2', 'x^3', 'x^', 'x²²', 'x(x', 'x++x', 'x/**x', 'x/0', 'x/(2−2)',
    'x/x', 'x^10000000', 'x'.repeat(500), 'window.alert(1)', '('.repeat(15) + 'x' + ')'.repeat(15),
  ]) assert.equal(mark(q, raw), 'invalid', raw)
  const seq = question('g8-sequence')
  assert.equal(mark(seq, seq.answer.replaceAll('n', 'x')), 'invalid')
  assert.equal(mark(seq, seq.answer + '+2n−2n'), 'correct')
})

// Read the visible problem, never the seed or generator's parameters. For
// canonical expanded expressions, use direct substitution separate from the
// answer parser. Three distinct points determine a quadratic uniquely.
function numbers(text: string) {
  return (text.replaceAll('−', '-').match(/-?\d+/g) ?? []).map(Number)
}
function at(text: string, value: number) {
  const terms = text.replaceAll(' ', '').replaceAll('−', '-').match(/[+-]?[^+-]+/g)!
  return terms.reduce((sum, term) => {
    const letter = term.search(/[xn]/)
    if (letter < 0) return sum + Number(term)
    const coefficient = term.slice(0, letter)
    const n = coefficient === '-' ? -1 : coefficient === '+' || coefficient === '' ? 1 : Number(coefficient)
    return sum + n * (term.endsWith('²') ? value ** 2 : value)
  }, 0)
}
const candidates = Array.from({ length: 101 }, (_, i) => i - 50)
function close(a: number, b: number) {
  assert.ok(Math.abs(a - b) < 1e-8, `${a} ≠ ${b}`)
}
function audit(q: Question) {
  const p = numbers(q.prompt), f = numbers(q.formula ?? '')
  const [num, den = 1] = numbers(q.answer), ans = num / den
  const verify = (fn: (x: number) => number) => {
    for (const x of [-3, 0, 7]) assert.ok(at(q.answer, x) === fn(x))
  }
  switch (q.family) {
    case 'g5-sale':
      assert.equal(ans - ans * p[0] / 100, p[1])
      break
    case 'g5-eliminate': {
      const [left, right] = q.formula!.split(',')
      const [a, b, u] = numbers(left)
      const [c, d, v] = numbers(right.startsWith('  x') ? '1' + right.trim() : right)
      const y = (u - a * ans) / b
      assert.equal(c * ans - d * y, v)
      break
    }
    case 'g5-trig': {
      const angle = p[0] * Math.PI / 180
      close(ans * (q.prompt.includes('opposite') ? Math.sin(angle) : Math.cos(angle)), p[1])
      assert.ok(q.diagram?.kind === 'triangle')
      assert.equal(q.diagram.angle, p[0] + '°')
      assert.equal(q.diagram.height || q.diagram.base, String(p[1]))
      break
    }
    case 'g5-garden':
      verify(x => (p[0] * x + p[1]) * (x + p[2]))
      break
    case 'g5-slope':
      assert.equal((p[2] - p[0]) * num, (p[3] - p[1]) * den)
      break
    case 'g5-sector':
      assert.equal(num * 360, p[1] * p[0] ** 2 * den)
      assert.ok(q.diagram?.kind === 'circle')
      assert.equal(q.diagram.radius, String(p[0]))
      assert.equal(q.diagram.angle, p[1] + '°')
      break
    case 'g6-dimensions':
      assert.ok(ans > p[1])
      assert.equal(ans * (ans - p[1]), p[0])
      break
    case 'g6-powers':
      close(f[0] * f[1] ** (f[2] / f[3]), ans)
      break
    case 'g6-draws':
    case 'g7-given': {
      let possible = 0, favourable = 0
      for (let i = 0; i < p[0] + p[1]; i++) for (let j = 0; j < i; j++) {
        const red = Number(i < p[0]) + Number(j < p[0])
        if (q.grade === 7 && red === 0) continue
        possible++
        if (red === (q.grade === 7 ? 2 : 1)) favourable++
      }
      assert.equal(num * possible, den * favourable)
      break
    }
    case 'g6-enlarge':
      assert.equal(p[0] + p[2] * (ans - p[0]), p[3])
      break
    case 'g6-perpendicular':
      verify(x => p[1] - (x - p[0]) * p[2])
      break
    case 'g6-similar':
      assert.equal(ans ** 2 * p[0] ** 3, p[2] ** 2 * p[1] ** 3)
      break
    case 'g7-surd': {
      const [top, n, b] = f
      const tail = ans * Math.sqrt(n) - top / (Math.sqrt(n) + b)
      close(tail, Math.round(tail))
      assert.ok(!Number.isInteger(Math.sqrt(n)))
      break
    }
    case 'g7-fractions': {
      const [a, b, c, d] = f
      const roots = candidates.filter(x => x !== b && x !== d && (x + a) / (x - b) === (x + c) / (x - d))
      assert.deepEqual(roots, [ans])
      break
    }
    case 'g7-compose': {
      const first = (x: number) => x ** 2 - f[0], second = (x: number) => f[1] * x - f[2]
      verify(x => first(second(x)) - second(first(x)))
      break
    }
    case 'g7-cosine': {
      const theta = p[2] * Math.PI / 180
      close(Math.hypot(p[0] - p[1] * Math.cos(theta), p[1] * Math.sin(theta)), Math.sqrt(ans))
      break
    }
    case 'g7-inverse':
      close((ans + p[2]) * Math.sqrt(p[0]), ans * Math.sqrt(p[1]))
      break
    case 'g8-minimum': {
      const parabola = q.formula!.split('=')[1]
      assert.equal(Math.min(...candidates.map(i => at(parabola, i / 2))), ans)
      break
    }
    case 'g8-vector': {
      const [a, b, left, right] = p
      const t = left / (left + right)
      close(a + t * (b - a), ans)
      assert.ok(q.diagram?.kind === 'vector')
      assert.deepEqual(q.diagram.parts, [left, right])
      break
    }
    case 'g8-tangent': {
      const [r2, x, y] = p
      assert.equal(x ** 2 + y ** 2, r2)
      assert.equal(x * (num - x * den) - y ** 2 * den, 0)
      assert.ok(q.diagram?.kind === 'tangent')
      assert.deepEqual(numbers(q.diagram.point), [x, y])
      break
    }
    case 'g8-sequence':
      assert.deepEqual(f.map((_, i) => at(q.answer, i + 1)), f)
      break
    case 'g8-reflections':
      close(f[1] * (ans - (f[0] - p[1])) - f[2], p[0])
      break
    case 'g8-interval':
      assert.equal(candidates.filter(i => at(q.formula!.split('<')[0], i) < 0).length, ans)
      break
    case 'g9-touch': {
      const parabola = q.formula!.split('=').at(-1)!
      const gaps = candidates.map(x => at(parabola, x) - (ans * x - f[0]))
      assert.ok(ans > 0 && Math.min(...gaps) === 0 && gaps.filter(v => !v).length === 1)
      break
    }
    case 'g9-bag': {
      const [r, lower, top, bottom] = p
      const possible = candidates.filter(b => b > lower &&
        ((r + b) * (r + b - 1) - r * (r - 1) - b * (b - 1)) * bottom === top * (r + b) * (r + b - 1))
      assert.deepEqual(possible, [ans])
      break
    }
    case 'g9-cone': {
      const [l, area] = p
      const r = candidates.find(i => i > 0 && i < l && i * (l + i) === area)!
      assert.equal((num * 3) ** 2, den ** 2 * r ** 4 * (l ** 2 - r ** 2))
      break
    }
    case 'g9-identity': {
      const [b, a] = p
      for (const sign of [-1, 1]) {
        const x = (a + sign * Math.sqrt(a * a + 4 * b)) / 2
        close(x ** 3 - f[0] / x ** 3, ans)
      }
      break
    }
    case 'g9-intersections': {
      const [line, curve] = q.formula!.split(',').map(text => text.split('=')[1])
      const [x, y] = candidates.filter(i => at(curve, i) === at(line, i))
      assert.equal(Math.abs(x * at(line, y) - y * at(line, x)), ans * 2)
      break
    }
    case 'g9-twice': {
      const apply = (x: number) => (x + f[0]) / (x - f[1])
      const roots = candidates.filter(x => apply(apply(x)) === x)
      assert.equal(roots.length, 2)
      assert.equal(roots[1] - roots[0], ans)
      break
    }
    case 'g9-factors': {
      const [h, lcm] = p
      let min = Infinity
      for (let x = h; x <= lcm; x += h) {
        const y = h * lcm / x
        if (!Number.isInteger(y) || y % h) continue
        if (!candidates.some(i => i > 1 && x % (i * h) === 0 && y % (i * h) === 0))
          min = Math.min(min, x + y)
      }
      assert.equal(ans, min)
      break
    }
    default:
      assert.fail('Add an independent check for ' + q.family)
  }
}

test('senior questions have GCSE support pages, stable prompts and checked mathematics', () => {
  const paths = new Set(topicPaths.values())
  assert.equal(new Set(senior.map(f => f.id)).size, senior.length)
  for (let grade = 5; grade <= 9; grade++) assert.ok(senior.filter(f => f.grade === grade).length >= 6)
  for (const family of senior) {
    const seen = new Set<string>()
    for (let seed = 0; seed < 4096; seed++) {
      const q = family.generate(seed)
      try {
        audit(q)
        seen.add(q.prompt + (q.formula ?? ''))
        if (seed < 256) {
          assert.deepEqual(family.generate(seed), q)
          assert.equal(q.family, family.id)
          assert.equal(q.grade, family.grade)
          assert.ok(paths.has('topics/' + q.slug + '/'), q.slug)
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
