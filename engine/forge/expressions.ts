// Recursive descent into exact polynomials. A node also remembers how the
// student formed a quantity, which matters when a model simplifies to x = c.
export type Q = Readonly<{ n: bigint; d: bigint }>
export type Polynomial = readonly [constant: Q, x: Q, y: Q, square: Q]
export type Node = {
  poly: Polynomial
  hasLetter: boolean
  operation?: { op: string; left: Node; right: Node }
}

export class InputError extends Error {
  code: string

  constructor(message: string, code = 'syntax') {
    super(message)
    this.code = code
  }
}

const limit = 1n << 256n
const large = () => new InputError('Try smaller numbers or a shorter expression.', 'limit')
export const zero: Q = { n: 0n, d: 1n }
export const one: Q = { n: 1n, d: 1n }
export const minus: Q = { n: -1n, d: 1n }

function fraction(n: bigint, d = 1n): Q {
  if (!d) throw new InputError('You cannot divide by zero. Check the denominator.', 'division')
  if (!n) return zero
  if (d < 0n) {
    d = -d
    n = -n
  }
  if (d !== 1n) {
    let a = n < 0n ? -n : n
    let b = d
    while (b) [a, b] = [b, a % b]
    n /= a
    d /= a
  }
  if (n >= limit || n <= -limit || d >= limit) throw large()
  return { n, d }
}

export const equal = (a: Q, b: Q) => a.n === b.n && a.d === b.d
export const negative = (a: Q): Q => ({ n: -a.n, d: a.d })
export const add = (a: Q, b: Q) => fraction(a.n * b.d + b.n * a.d, a.d * b.d)
export const times = (a: Q, b: Q) => fraction(a.n * b.n, a.d * b.d)
export const divide = (a: Q, b: Q) => fraction(a.n * b.d, a.d * b.n)

export function combine(a: Polynomial, b: Polynomial, sign: Q): Polynomial {
  const component = (i: number) => add(a[i], times(sign, b[i]))
  return [component(0), component(1), component(2), component(3)]
}

function multiply(a: Polynomial, b: Polynomial): Polynomial {
  const [c, x, y, square] = a
  const [e, u, v, squared] = b
  // Only univariate quadratics and bivariate affine forms are supported.
  if ((square.n && (u.n || v.n || squared.n)) ||
    (squared.n && (x.n || y.n)) || (y.n && (u.n || v.n)) || (v.n && x.n)) {
    throw new InputError('Use at most a square in one letter. Keep equations with two letters linear.', 'degree')
  }
  return [
    times(c, e),
    add(times(c, u), times(e, x)),
    add(times(c, v), times(e, y)),
    add(add(times(c, squared), times(e, square)), times(x, u)),
  ]
}

function constant(value: Q): Node {
  return { poly: [value, zero, zero, zero], hasLetter: false }
}

function binary(left: Node, op: string, right: Node): Node {
  const a = left.poly
  const b = right.poly
  let poly: Polynomial
  if (op === '+' || op === '-') poly = combine(a, b, op === '+' ? one : minus)
  else if (op === '/') {
    if (right.hasLetter) {
      throw new InputError('Keep letters out of denominators. They can rule out values. Try a form without dividing by a letter.', 'domain')
    }
    poly = multiply(a, constant(divide(one, b[0])).poly)
  } else poly = multiply(a, b)
  return { poly, hasLetter: left.hasLetter || right.hasLetter, operation: { op, left, right } }
}

function tokens(source: string): string[] {
  const input = source.toLowerCase().replace(/[·⋅×]/g, '*').replace(/[÷∕⁄]/g, '/')
    .replace(/[−–]/g, '-').replace(/[⁰¹²³⁴]/g, s => '^' + '⁰¹²³⁴'.indexOf(s))
  const parts = input.match(/\d+(?:\.\d*)?|\.\d+|\S/g) ?? []
  if (parts.length > 80) throw large()
  if (!parts.length) throw new InputError('Write something on both sides of the equals sign.')
  return parts
}

const isNumber = (s?: string) => !!s && /^(?:\d|\.\d)/.test(s)
const isLetter = (s?: string) => !!s && /^[a-z]$/.test(s)
const opens = (s: string) => s === '(' || s === '['

// + and − bind less tightly than multiplication and division. Juxtaposition
// follows the same left-to-right convention as an explicit ×.
export function expression(source: string, letters: string): Node {
  if (source.length > 120) throw large()
  const parts = tokens(source)
  let index = 0

  function atom(depth: number): Node {
    const next = parts[index++]
    if (opens(next)) {
      if (depth >= 12) throw large()
      const inside = sum(depth + 1)
      if (parts[index++] !== (next === '(' ? ')' : ']'))
        throw new InputError('Check that each opening bracket has a matching closing bracket.')
      return inside
    }
    if (isLetter(next)) {
      if (!letters.includes(next))
        throw new InputError(letters ? 'Use only ' + letters.split('').join(' and ') + ' for this puzzle.' : 'Enter a number.', 'variable')
      return { hasLetter: true, poly: next === letters[0] ? [zero, one, zero, zero] : [zero, zero, one, zero] }
    }
    if (isNumber(next)) {
      const [whole, decimal = ''] = next.split('.')
      if (whole.length + decimal.length > 15) throw large()
      return constant(fraction(BigInt(whole + decimal), 10n ** BigInt(decimal.length)))
    }
    if (next === '+' || next === '-' || next === '*' || next === '/')
      throw new InputError('Check the signs. Put a negative number in brackets after an operation.')
    throw new InputError('Check the brackets and signs. Each operation needs a number or a letter.')
  }

  function power(depth: number) {
    let base = atom(depth)
    if (parts[index] === '^') {
      index++
      const exponent = parts[index++]
      if (!/^[0-4]$/.test(exponent) || parts[index] === '^')
        throw new InputError('Use a single whole-number power from 0 to 4, or up to 2 on a letter.', 'degree')
      if (base.hasLetter && !['1', '2'].includes(exponent))
        throw new InputError('Use a power of 1 or 2 on a letter.', 'degree')
      if (exponent === '0') {
        if (base.poly[0].n === 0n) throw new InputError('Zero to the power zero is undefined here.', 'domain')
        base = constant(one)
      } else {
        const original = base
        for (let i = 1; i < Number(exponent); i++) base = binary(base, '*', original)
      }
    }
    if (parts[index] === '%') {
      index++
      base = binary(base, '/', constant(fraction(100n)))
    }
    return base
  }

  function product(depth: number, sign = false) {
    let value = power(depth)
    if (sign) value = value.hasLetter || value.operation
      ? binary(constant(minus), '*', value)
      : constant(negative(value.poly[0]))
    while (index < parts.length) {
      const op = parts[index]
      if (op === '*' || op === '/') index++
      else if (!opens(op) && !isLetter(op)) break
      value = binary(value, op === '/' ? '/' : '*', power(depth))
    }
    return value
  }

  function sum(depth: number) {
    const unary = parts[index]
    if (unary === '+' || unary === '-') index++
    let value = product(depth, unary === '-')
    while (parts[index] === '+' || parts[index] === '-') {
      const sign = parts[index++]
      value = binary(value, sign, product(depth))
    }
    return value
  }

  const result = sum(0)
  if (index < parts.length) throw new InputError('Check the brackets, decimal points and missing operation signs.')
  return result
}
