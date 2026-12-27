import {
  add, combine, divide, equal, expression, InputError, minus, negative, one, times,
  type Node, type Polynomial, type Q,
} from './expressions.ts'
import type { Puzzle } from './types.ts'

type Equation = { left: Node; right: Node; residual: Polynomial }
type Check = { ok: boolean; message: string; kind: string }

function equation(line: string, letters: string): Equation {
  if (line.length > 120) throw new InputError('Keep each equation under 121 characters.', 'limit')
  const sides = line.split(/[=＝]/)
  if (sides.length !== 2)
    throw new InputError('Use one equals sign to connect two quantities with the same value.', 'equality')
  const left = expression(sides[0], letters)
  const right = expression(sides[1], letters)
  return { left, right, residual: combine(left.poly, right.poly, minus) }
}

function same(a: Polynomial, b: Polynomial) {
  return a.every((value, i) => equal(value, b[i]))
}

function sameSides(a: Equation, b: Equation) {
  return (same(a.left.poly, b.left.poly) && same(a.right.poly, b.right.poly))
    || (same(a.left.poly, b.right.poly) && same(a.right.poly, b.left.poly))
}

// If U = kR with k nonzero, the two differences vanish at exactly the same
// points. Comparing all coefficients also detects extra roots introduced by
// squaring. For linear equations this alone does not establish modelling.
function relativeScale(user: Polynomial, reference: Polynomial): Q | undefined {
  const i = reference.findIndex(value => value.n !== 0n)
  if (i < 0 || !user[i].n) return
  const k = divide(user[i], reference[i])
  return user.every((value, j) => equal(value, times(k, reference[j]))) ? k : undefined
}

// Distribute numeric factors over sums, keeping the parts of a total apart.
// For instance x=(31-4)/3 retains the two constants -31/3 and +4/3.
function pieces(node: Node, factor: Q, axis: number, out: Q[]) {
  const op = node.operation
  if (op) {
    const { left, right } = op
    if (op.op === '+' || op.op === '-') {
      pieces(left, factor, axis, out)
      pieces(right, op.op === '-' ? negative(factor) : factor, axis, out)
      return
    }
    if (op.op === '/') {
      pieces(left, divide(factor, right.poly[0]), axis, out)
      return
    }
    if (!right.hasLetter && (left.hasLetter || left.operation)) {
      pieces(left, times(factor, right.poly[0]), axis, out)
      return
    }
    if (!left.hasLetter) {
      pieces(right, times(factor, left.poly[0]), axis, out)
      return
    }
  }
  const value = times(node.poly[axis], factor)
  if (value.n) out.push(value)
}

function parts(line: Equation, axis: number, scale: Q) {
  const pair = [times(scale, line.left.poly[axis]), times(negative(scale), line.right.poly[axis])]
  const terms: Q[] = []
  pieces(line.left, scale, axis, terms)
  pieces(line.right, negative(scale), axis, terms)
  // Adding a clue and immediately cancelling it should not count as evidence.
  const remaining: Q[] = []
  for (const value of terms) {
    const index = remaining.findIndex(v => equal(v, negative(value)))
    if (index >= 0) remaining.splice(index, 1)
    else remaining.push(value)
  }
  return [pair, remaining].filter(group => group.length > 1 && group.every(v => v.n))
}

function sameParts(user: Equation, model: Equation, scale: Q) {
  // At least one signed term survives on an axis split into two or more
  // parts in both forms. The remaining terms may be combined. For example
  // 7(x+2)+4=123 becomes x+2=17, retaining +2 when divided through by 7.
  return [0, 1].some(axis => {
    const expected = parts(model, axis, scale).flat()
    if (!expected.length) return false
    return parts(user, axis, one).flat().some(term => expected.some(v => equal(v, term)))
  })
}

function magnitude(q: Q) {
  return q.n < 0n ? negative(q) : q
}

// A saving of £30 at 30% makes 30/30×100 look like a bare 100 with
// cancelling factors. The amount, the rate and the conversion are all shown.
function percentageConversion(side: Node, scale: Q, model: Equation) {
  if (side.hasLetter || !side.operation) return false
  const { op, left, right } = side.operation
  const l = left.operation
  const hundred = { n: 100n, d: 1n }
  function matches(amount: Node, percent: Node, unit: Node) {
    return equal(unit.poly[0], hundred)
      && equal(amount.poly[0], magnitude(model.residual[0]))
      && equal(times(scale, percent.poly[0]), hundred)
  }
  return (op === '*' && l?.op === '/' && matches(l.left, l.right, right))
    || (op === '/' && l?.op === '*' && matches(l.left, right, l.right))
}

function visibleScale(side: Node, scale: Q, model: Equation) {
  // A sequence of divisions and multiplications can apply a single scale.
  // Keep the chain for x=124/80×100 and x=936.27/1.01/1.03. Power nodes
  // may reuse a subtree, so visit each distinct node at most once.
  const seen = new Set<Node>()
  function visit(node: Node, product: Q): boolean {
    const op = node.operation
    if (!op || seen.has(node) || !node.poly.some(q => q.n)) return false
    seen.add(node)
    const { left, right } = op
    function apply(base: Node, factor: Q) {
      const multiplier = magnitude(factor)
      if (!multiplier.n) return false
      const combined = times(product, multiplier)
      if (!equal(combined, one) &&
        (equal(combined, scale) || clearedDenominator(model, divide(scale, combined)))) return true
      return visit(base, combined)
    }
    const sameFactor = (a: Node, b: Node) =>
      !a.hasLetter && !b.hasLetter && equal(magnitude(a.poly[0]), magnitude(b.poly[0]))
    const l = left.operation
    const r = right.operation
    if (op.op === '/') {
      // Cancelling adjacent factors, as in (9×3)/3, adds no evidence.
      if (l?.op === '*' && sameFactor(l.left, right)) return visit(l.right, product)
      if (l?.op === '*' && sameFactor(l.right, right)) return visit(l.left, product)
      // A reduced fraction such as 20/9 can itself be the final numerical
      // answer. Distinguish it from a visible calculation like (4×5)/(4+5).
      if (equal(product, one) && !node.hasLetter && !left.operation && !right.operation
        && left.poly[0].d === 1n && right.poly[0].d === 1n
        && node.poly[0].d === magnitude(right.poly[0]).n) return false
      return apply(left, divide(one, right.poly[0]))
    }
    if (op.op !== '*') return false
    if (l?.op === '/' && sameFactor(l.right, right)) return visit(l.left, product)
    if (r?.op === '/' && sameFactor(r.right, left)) return visit(r.left, product)
    // Multiplying a bare answer by 1 cannot give it modelling evidence.
    if (!left.hasLetter && equal(magnitude(left.poly[0]), one)) return visit(right, product)
    if (!right.hasLetter && equal(magnitude(right.poly[0]), one)) return visit(left, product)
    return (!right.hasLetter && apply(left, right.poly[0])) || (!left.hasLetter && apply(right, left.poly[0]))
  }
  return percentageConversion(side, scale, model) || visit(side, one)
}

function clearedDenominator(model: Equation, scale: Q) {
  if (scale.d !== 1n) return false
  if ([model.left, model.right].some(side => side.poly.some(({ d }) => {
    if (d === 1n) return false
    if (scale.n === d) return true
    // A percentage or decimal may use 100 even if the fraction reduces.
    return (scale.n === 10n || scale.n === 100n || scale.n === 1000n) && scale.n % d === 0n
  }))) return true

  // Combining fractions can reduce away a legitimate common denominator.
  // For x/10 + x/14, the coefficient reduces to 6/35, while students can
  // multiply through by the LCM 70 or by the product 140.
  let product = one
  let lcm = one
  function collect(node: Node) {
    const op = node.operation
    if (!op) return
    if (op.op === '/') {
      const divisor = magnitude(op.right.poly[0])
      if (divisor.d === 1n) {
        product = times(product, divisor)
        lcm = times(lcm, { n: divide(divisor, lcm).n, d: 1n })
      }
    } else collect(op.right)
    collect(op.left)
  }
  collect(model.left)
  collect(model.right)
  return equal(scale, lcm) || equal(scale, product)
}

function showsRelationship(user: Equation, model: Equation, k: Q) {
  if (model.residual[3].n) return true
  const scale = magnitude(k)
  const nonUnit = !equal(magnitude(user.residual[1]), one)
  if (nonUnit && (equal(scale, one) || clearedDenominator(model, scale))) return true
  if (sameParts(user, model, k)) return true
  // A solved expression such as x=27/3 must still show the division.
  return !equal(scale, one) && (visibleScale(user.left, scale, model) || visibleScale(user.right, scale, model))
}

const fail = (kind: string, message: string): Check => ({ ok: false, kind, message })
const success = (direct: boolean): Check => direct
  ? { ok: true, kind: 'model', message: 'Your equation matches the story.' }
  : { ok: true, kind: 'rearranged', message: 'That rearrangement keeps the balance.' }

function checkPair(user: Equation[], model: Equation[]) {
  if (user.some(line => line.residual[3].n))
    return fail('degree', 'Use two linear equations. Which quantities appear in each clue?')
  for (const [first, second] of [model, [model[1], model[0]]]) {
    if (relativeScale(user[0].residual, first.residual) && relativeScale(user[1].residual, second.residual)) {
      return {
        ok: true,
        kind: sameSides(user[0], first) && sameSides(user[1], second) ? 'model' : 'rearranged',
        message: 'Both equations match their clues.',
      }
    }
  }
  if (relativeScale(user[0].residual, user[1].residual))
    return fail('dependent', 'Those two lines give the same information. Use the other clue for a second equation.')
  // Elimination can produce the correct intersection while hiding the two
  // original clues. Distinguish that case from a mathematically wrong pair.
  const [a, b] = model.map(line => line.residual)
  const det = (i: number, j: number) => add(times(a[i], b[j]), negative(times(a[j], b[i])))
  const d = det(1, 2)
  if (d.n) {
    const x = divide(det(2, 0), d)
    const y = divide(det(0, 1), d)
    if (user.every(({ residual: [c, u, v] }) => !add(c, add(times(u, x), times(v, y))).n))
      return fail('modelling', 'Keep both clues visible. Show the pair of equations before solving or eliminating a letter.')
  }
  return fail('system', 'Write one equation for each clue. Check what x and y stand for.')
}

function sharesRoot(linear: Polynomial, quadratic: Polynomial) {
  const root = divide(negative(linear[0]), linear[1])
  return !add(quadratic[0], times(root, add(quadratic[1], times(quadratic[3], root)))).n
}

function checkSingle(user: Equation, model: Equation, puzzle: Puzzle, variable: string): Check {
  const u = user.residual
  const m = model.residual
  // Some contexts justify a second form. For example, both lengths in
  // a square-area puzzle must be positive, so their ratio is positive too.
  const targets = [model, ...(puzzle.alternatives ?? []).map(line => equation(line, 'x'))]
  let matched = false
  for (const target of targets) {
    if (sameSides(user, target)) return success(target === model)
    const k = relativeScale(u, target.residual)
    if (!k) continue
    if (showsRelationship(user, target, k)) return success(false)
    matched = true
  }
  if (matched)
    return fail('modelling', 'Show how the quantities in the story fit together. Save the numerical answer for the next step.')
  for (const mistake of puzzle.mistakes ?? []) {
    if (sameSides(user, equation(mistake.equation, 'x')))
      return fail('misconception', mistake.feedback.replace(/(^|[^a-z])x(?![a-z])/g, '$1' + variable))
  }
  if (u[3].n && !m[3].n && sharesRoot(m, u)) {
    const repeated = equal(times(u[1], u[1]), times({ n: 4n, d: 1n }, times(u[0], u[3])))
    return repeated
      ? fail('modelling', 'Show the relationship directly, before squaring it.')
      : fail('extra', 'That equation introduces another solution. Check whether you need a square.')
  }
  if (!u[3].n && m[3].n && sharesRoot(u, m))
    return fail('missing', 'Show the original relationship before choosing a root that fits the story.')
  if (u[3].n && m[3].n) {
    const difference = combine(u, m, negative(divide(u[3], m[3])))
    if (difference[1].n && sharesRoot(difference, m))
      return fail('modelling', 'One root agrees, but the other has changed. Show the original relationship.')
  }
  const matchesSide = (side: Node) => same(side.poly, model.left.poly) || same(side.poly, model.right.poly)
  if (matchesSide(user.left) !== matchesSide(user.right)) {
    const [fixed, other] = matchesSide(user.left) ? ['left', 'right'] : ['right', 'left']
    return fail('mismatch', 'The ' + fixed + ' side matches part of the story. Check the ' + other + ' side.')
  }
  return fail('mismatch', 'The two sides describe different amounts. Check how each quantity is used.')
}

export function checkModel(puzzle: Puzzle, lines: string[], variable = 'x'): Check {
  const system = puzzle.equations.length === 2
  if (lines.length !== puzzle.equations.length || ![1, 2].includes(lines.length))
    return fail('count', system ? 'Write two equations, one for each clue.' : 'Write one complete equation.')
  if (!system && !/^[a-z]$/i.test(variable)) return fail('variable', 'Choose one letter for the unknown.')
  const letters = system ? 'xy' : variable.toLowerCase()
  try {
    const user = lines.map(line => equation(line, letters))
    for (const line of user) {
      if (!line.left.hasLetter && !line.right.hasLetter)
        return fail('variable', 'Include ' + (system ? 'the unknowns' : letters) + ' to model the missing quantity.')
      if (!line.residual.slice(1).some(q => q.n))
        return line.residual[0].n
          ? fail('impossible', 'The letters cancel and the numbers disagree. Check both sides.')
          : fail('identity', 'This balances for every value. Use a clue that fixes the unknown.')
    }
    const model = puzzle.equations.map(line => equation(line, system ? 'xy' : 'x'))
    return system ? checkPair(user, model) : checkSingle(user[0], model[0], puzzle, letters)
  } catch (error) {
    if (error instanceof InputError) return fail(error.code, error.message)
    throw error
  }
}

export function checkAnswer(input: string, expected: string): boolean {
  try {
    return equal(expression(input, '').poly[0], expression(expected, '').poly[0])
  } catch (error) {
    if (error instanceof InputError) return false
    throw error
  }
}

export function answerValue(input: string): 'negative' | 'nonnegative' | 'invalid' {
  try {
    return expression(input, '').poly[0].n < 0n ? 'negative' : 'nonnegative'
  } catch (error) {
    if (error instanceof InputError) return 'invalid'
    throw error
  }
}
