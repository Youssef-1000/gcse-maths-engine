import { fraction, random, type PickInt } from '../core.ts'
import { challengeNumber } from '../game-day.ts'

export const modes = ['Foundation', 'Higher'] as const
export type Mode = (typeof modes)[number]
export type Group = { name: string; reason: string; tiles: string[] }
export type Puzzle = { groups: Group[]; order: number[]; clue: string; decoys: number[][] }

export function shuffle<T>(items: T[], pick: PickInt): T[] {
  const copy = items.slice()
  for (let i = copy.length - 1; i > 0; i--) {
    const j = pick(0, i)
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

const sign = (n: number) => (n === 0 ? '' : n < 0 ? '−' + -n : '+' + n)
const term = (n: number, x = 'x') =>
  n === 1 ? x : n === -1 ? '−' + x : n === 0 ? '' : String(n).replace('-', '−') + x
const group = (name: string, reason: string, tiles: string[]): Group => ({ name, reason, tiles })
const indices = Array.from({ length: 16 }, (_, i) => i)
const preview = (n: number) => String(n).replace('-', '−')
const pick4 = (pool: string[], pick: PickInt) => shuffle(pool, pick).slice(0, 4)

// A connection must work as part of a complete partition. Check the declared
// rules and the deliberate alternative quartets, regardless of solving order.
export function partitions(candidates: number[][], left = 65535): number {
  if (!left) return 1
  let count = 0
  const first = left & -left
  for (const set of candidates) {
    const mask = set.reduce((a, i) => a | (1 << i), 0)
    if (mask & first && (mask & left) === mask) count += partitions(candidates, left ^ mask)
    if (count > 1) break
  }
  return count
}
export const sets = [0, 4, 8, 12].map((i) => indices.slice(i, i + 4))

type Design = { clue: string; groups: Group[]; decoys?: number[][] }
type Builder = (pick: PickInt, hard: boolean, round: number) => Design
function mixed(pick: PickInt, hard: boolean): Design {
  const prime = shuffle([2, 3, 5, 7, 11, 13, 17, 19], pick)
  const roots = shuffle([4, 5, 6, 7, 8, 9, 10, 11, 12], pick)
  const p = pick(2, 5)
  const square = group(
    'Perfect squares',
    'Each value is a whole number multiplied by itself. The roots are ' +
      roots.slice(0, 4).join(', ') +
      '.',
    [String(roots[0] ** 2), String(roots[1] ** 2), String(roots[2] ** 2), roots[3] + '²'],
  )
  const primes = group(
    'Prime numbers',
    'The values ' + prime.slice(0, 4).join(', ') + ' each have exactly two positive factors.',
    [String(prime[0]), String(prime[1]), '√' + prime[2] ** 2, prime[3] * p + '÷' + p],
  )
  const e = pick(2, 4),
    d = 2 ** e
  const part = group(
    'Equivalent to 1/' + d,
    'A negative power gives a reciprocal. Divide a percentage by 100 to get the same fraction.',
    [100 / d + '%', String(1 / d), p + '/' + p * d, '2⁻' + '⁰¹²³⁴'[e]],
  )
  const n = pick(2, 5),
    a = n * n
  if (hard) {
    // Cross the notation between groups so a radical, a trig function
    // or a fraction alone cannot identify the intended connection.
    square.tiles = [
      '√' + roots[0] ** 4,
      roots[1] + '√' + roots[1] ** 2,
      2 * roots[2] ** 2 + 'cos60°',
      roots[3] ** 2 * p + '÷' + p,
    ]
    primes.tiles = [
      '∛' + prime[0] ** 3,
      2 * prime[1] + 'sin30°',
      '√' + prime[2] ** 2,
      prime[3] * p + '/√' + p * p,
    ]
    part.tiles = ['2⁻' + '⁰¹²³⁴'[e], '√' + d * d + '/' + d * d, 'sin30°/' + d / 2, '√3/√' + 3 * d * d]
    part.reason =
      'Use sin 30° = ½ and cancel the square roots. A negative exponent takes the reciprocal.'
  }
  const extra = hard
    ? group(
        'Equal to ' + n + '√2',
        'Take out square factors and rationalise the denominator. The square of every value is ' +
          2 * a +
          '.',
        ['√' + 2 * a, n * 2 + '/√2', n + 1 + '√2−√2', n + '√8÷2'],
      )
    : group(
        'Equivalent to ' + n + '/7',
        'Convert division to a fraction and cancel common factors. Every tile reduces to ' + n + '/7.',
        [2 * n + '/14', n * 3 + '÷21', n * 5 + '/35', '√' + a + '/7'],
      )
  return {
    clue: hard
      ? 'Find number families and equal values. Angles are in degrees.'
      : 'Look for number families and equal values.',
    groups: [square, primes, part, extra],
  }
}

function expressions(pick: PickInt, hard: boolean, round: number): Design {
  if (hard) {
    const [a, b, c, d] = shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10, 11], pick)
    const radicand = 3 + Math.abs(round % 17)
    const k = pick(2, 6)
    return {
      clue: 'Find four exact values. Angles are in degrees.',
      groups: [
        group('Equal to ' + a, 'Use sin 30° = ½, tan 45° = 1 and cancel the matching square roots.', [
          '√' + a * a,
          2 * a + 'sin30°',
          a + 'tan45°',
          a + '√' + radicand + '/√' + radicand,
        ]),
        group(
          'Equal to 1/' + b,
          'Use the reciprocal rule for a negative power, then simplify each fraction. Cos 60° is ½.',
          [b + '⁻¹', '√' + b * b + '/' + b * b, '2cos60°/' + b, '√' + k + '/√' + k * b * b],
        ),
        group(
          'Equal to ' + c + '√3',
          'Use tan 60° = √3 and sin 60° = √3/2. Multiply top and bottom by √3 in the fraction.',
          ['√' + 3 * c * c, c + 'tan60°', 2 * c + 'sin60°', 3 * c + '/√3'],
        ),
        group('Equal to ' + d + '√2', 'Cos 45° is √2/2 and its reciprocal is √2. Also √8 = 2√2.', [
          d + '√8÷2',
          2 * d + 'cos45°',
          d + '/cos45°',
          d + 2 + '√2−√8',
        ]),
      ],
    }
  }
  const values = [
    shuffle([20, 25, 50, 75], pick)[0],
    shuffle([30, 35, 45, 65], pick)[0],
    shuffle([12.5, 37.5, 62.5, 87.5], pick)[0],
    shuffle([15, 40, 55, 85], pick)[0],
  ]
  return {
    clue: 'Match equal proportions. For discounts, use the share left to pay.',
    groups: values.map((n, i) => {
      const k = pick(2, 6)
      const tiles = [
        n + '%',
        String(n / 100),
        fraction(n * 2, 200),
        k * n * 2 + '/' + k * 200,
        n * 2 + '÷200',
        100 - n + '% off',
      ]
      // "off" means the fraction of the original price still payable.
      return group(
        n + '% of the original',
        'Divide ' +
          n +
          ' by 100 to get ' +
          n / 100 +
          '. A discount of ' +
          (100 - n) +
          '% leaves ' +
          n +
          '% to pay.',
        i === 0
          ? tiles.slice(0, 4)
          : i === 3
            ? [tiles[1], tiles[3], tiles[4], tiles[5]]
            : pick4(tiles, pick),
      )
    }),
  }
}

function algebra(pick: PickInt, hard: boolean): Design {
  const answers = shuffle([2, 3, 4, 5, 6, 7, 8, 9], pick).slice(0, 4)
  const roots = new Map<number, number[]>()
  const groups = answers.map((n, i) => {
    const a = pick(2, 5),
      b = pick(2, 7),
      c = pick(1, 5)
    if (hard) {
      const other = [-(b + 2), -(b + 3), -b, -(b + 1)]
      // Later quartets share a root with an earlier one, but the reverse
      // never happens. Exactly one allocation uses all sixteen tiles.
      if (i > 0) other[0] = answers[i - 1]
      if (i > 1) other[1] = answers[i - 2]
      other.forEach((m, j) => {
        for (const root of [n, m]) roots.set(root, [...(roots.get(root) ?? []), i * 4 + j])
      })
      const tiles = other.map((m) => 'x²' + (n + m < 0 ? '+' : '') + term(-(n + m)) + sign(n * m))
      const factors = other.map((m) => '(' + 'x' + sign(-m) + ')').join(', ')
      return group(
        'Factor (x−' + n + ')',
        'Each expression is zero at x = ' + n + '. Its other factor, in order, is ' + factors + '.',
        tiles,
      )
    }
    const pool = [
      'x+' + b + '=' + (n + b),
      a + 'x=' + a * n,
      'x−' + c + '=' + preview(n - c),
      'x/' + n + '=1',
      a + 'x+' + b + '=' + (a * n + b),
      a + '(x−' + c + ')=' + preview(a * (n - c)),
      a + 1 + 'x=x+' + a * n,
    ]
    return group(
      'x = ' + n,
      'Undo addition or subtraction before dividing by the coefficient. Substituting ' +
        n +
        ' for x balances all four equations.',
      i === 0 ? pool.slice(0, 4) : i === 3 ? pool.slice(3) : pick4(pool, pick),
    )
  })
  const decoys = hard ? quartets(roots) : []
  return {
    groups,
    decoys,
    clue: hard
      ? 'Find four shared factors of these quadratics.'
      : 'Group equations with the same solution.',
  }
}

// Enumerate every four-tile candidate for a shared property, including
// possible red herrings outside the intended rules.
function quartets<K>(byProperty: Map<K, number[]>) {
  const alternatives = new Map<string, number[]>()
  for (const ids of byProperty.values()) {
    for (let i = 0; i < ids.length; i++)
      for (let j = i + 1; j < ids.length; j++)
        for (let k = j + 1; k < ids.length; k++)
          for (let l = k + 1; l < ids.length; l++) {
            const q = [ids[i], ids[j], ids[k], ids[l]]
            if (q[0] >> 2 !== q[3] >> 2) alternatives.set(q.join(), q)
          }
  }
  return [...alternatives.values()]
}

function points(pick: PickInt, hard: boolean): Design {
  const a = pick(1, 4),
    b = pick(2, 6),
    m = pick(2, 4)
  const n = pick(1, 4) * 12
  const rules: [string, string, (x: number) => number][] = [
    ['y = x' + sign(a), 'Subtract x from y. The difference is always ' + a + '.', (x) => x + a],
    ['y = ' + b + ' − x', 'The coordinates add to ' + b + ' each time.', (x) => b - x],
    hard
      ? [
          'xy = ' + n,
          'Multiply the coordinates. Their product stays at ' +
            n +
            ' so y is inversely proportional to x.',
          (x) => n / x,
        ]
      : ['y = ' + m + 'x', 'Each y-coordinate is ' + m + ' times its x-coordinate.', (x) => m * x],
    hard
      ? [
          'y = x²' + sign(-b),
          'Square each x-coordinate and subtract ' + b + ' to get y.',
          (x) => x * x - b,
        ]
      : [
          'y = ' + m + 'x' + sign(a),
          'Multiply x by ' + m + ' and add ' + a + ' to get y.',
          (x) => m * x + a,
        ],
  ]
  const xs = shuffle([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6], pick)
  const points: number[][] = []
  const groups = rules.map(([name, reason, f], i) => {
    const options = shuffle(xs, pick).filter(
      (x) => Number.isInteger(f(x)) && rules.every(([, , g], j) => i === j || g(x) !== f(x)),
    )
    for (const x of options.slice(0, 4)) points.push([x, f(x)])
    return group(
      name,
      reason,
      options.slice(0, 4).map((x) => '(' + preview(x) + ', ' + preview(f(x)) + ')'),
    )
  })
  const byCurve = new Map<string, number[]>()
  for (let i = 0; i < points.length; i++) {
    const [x, y] = points[i]
    const properties = new Set<string>()
    if (hard) {
      properties.add('inverse' + x * y)
      properties.add('square' + (y - x * x))
    }
    for (const [u, v] of points) {
      if (u === x) continue
      const slope = (y - v) / (x - u)
      if (hard || Number.isInteger(slope)) {
        // Name the line with exact rational gradient and intercept.
        const orientation = Math.sign(x - u)
        properties.add(
          fraction((y - v) * orientation, Math.abs(x - u)) +
            ',' +
            fraction((x * v - y * u) * orientation, Math.abs(x - u)),
        )
      }
    }
    for (const k of properties) byCurve.set(k, [...(byCurve.get(k) ?? []), i])
  }
  return {
    groups,
    decoys: quartets(byCurve),
    clue: hard
      ? 'Match y = mx + c, y = k/x or y = x² + c.'
      : 'Find four straight lines with integer gradients.',
  }
}

function powers(pick: PickInt, hard: boolean): Design {
  const bases = shuffle(hard ? [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] : [2, 3, 4, 5, 6, 7, 8, 9], pick)
  return {
    clue: hard ? 'Group by the power of x. Assume x > 0.' : 'Look for expressions with equal values.',
    groups: bases.slice(0, 4).map((a, i) => {
      const sup = (k: number) =>
        String(k)
          .split('')
          .map((t) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(t)])
          .join('')
      const key = hard ? [pick(2, 3), pick(4, 6), -pick(1, 2), -3][i] : a
      if (hard) {
        const power = (k: number) => 'x' + (k < 0 ? '⁻' : '') + sup(Math.abs(k))
        const exp = power(key)
        return group(
          'Simplifies to ' + exp,
          'Add exponents to multiply, subtract them to divide and halve the exponent for a square root. Each gives power ' +
            preview(key) +
            '.',
          [
            power(a + key) + '×' + power(-a),
            power(key + a) + '÷' + power(a),
            '√(x' + sup(2 * Math.abs(key)) + ')' + (key < 0 ? '⁻¹' : ''),
            '(' + power(-key) + ')⁻¹',
          ],
        )
      }
      const k = pick(2, 7)
      return group(
        'Equal to ' + a,
        'The square root and cube root undo the corresponding powers. Apply powers before addition or division.',
        pick4(
          [
            '√' + a * a,
            '∛' + a ** 3,
            k * a + '÷' + k,
            '(' + a + '²)÷' + a,
            a + 1 + '²−' + ((a + 1) ** 2 - a),
            '√' + 4 * a * a + '÷2',
            a + '⁰+' + (a - 1),
          ],
          pick,
        ),
      )
    }),
  }
}

function gradients(pick: PickInt, hard: boolean): Design {
  const slopes = [pick(1, 3), -pick(1, 3), pick(4, 6), -pick(4, 6)]
  return {
    clue: hard ? 'Find parallel lines in different forms.' : 'Match lines with the same gradient.',
    groups: slopes.map((m) => {
      const b = pick(1, 14),
        p = term(m)
      if (hard) {
        const d = Math.abs(m) + 1
        return group(
          'Gradient ' + preview(m) + '/' + d,
          'Rearrange to y = mx + c. Divide every term by the coefficient of y to get gradient ' +
            preview(m) +
            '/' +
            d +
            '.',
          [
            term(d, 'y') + '=' + p + sign(b),
            term(-m) + '+' + term(d, 'y') + '=' + preview(-b),
            term(2 * m) + '−' + term(d * 2, 'y') + '=' + 2 * (b + 1),
            term(d, 'y') + '+' + b + '=' + p + sign(2 * b + 1),
          ],
        )
      }
      const left = term(-m)
      return group(
        'Gradient ' + preview(m),
        'Make y the subject. The coefficient of x is ' +
          preview(m) +
          ' in every line. Different intercepts change the height only.',
        [
          'y=' + p + sign(b),
          'y=' + preview(-b) + (m > 0 ? '+' : '') + p,
          left + '+y=' + (b + 1),
          'y=' + p + sign(-(b + 2)),
        ],
      )
    }),
  }
}

function units(pick: PickInt, hard: boolean, round: number): Design {
  const digits = [2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18]
  // Step through all 16 × 15 ordered pairs and four scale choices
  // before repeating. The stride is coprime to 960.
  const card = (((round * 317 + 133) % 960) + 960) % 960
  const area = digits[card % 16]
  const volume = digits.filter((n) => n !== area)[Math.floor(card / 16) % 15]
  const pool = hard ? [area, volume, area, volume] : shuffle(digits, pick)
  // Match the digits at two different scales to make unit conversion essential.
  const divisors = [Math.floor(card / 240) % 2 ? 10 : 100, card < 480 ? 10 : 100]
  return {
    clue: hard
      ? 'Compare areas and volumes in matching units.'
      : 'Convert the units, then match equal measurements.',
    groups: pool.slice(0, 4).map((a, i) => {
      if (hard) {
        const power = (i % 2) + 2,
          unit = power === 2 ? '²' : '³'
        const value = i < 2 ? a : a / divisors[i - 2]
        const items = ['m', 'dm', 'cm', 'mm'].map(
          (u, j) => Math.round(value * 10 ** (power * j)) + u + unit,
        )
        // For fractional square or cubic metres retain the exact leading decimal.
        items[0] = value + 'm' + unit
        if (power === 3) items[3] = Math.round(value * 1000) + ' L'
        return group(
          value + ' m' + unit,
          'Each step down the metric scale multiplies the count by ' +
            10 ** power +
            '. ' +
            (power === 3 ? 'One litre is 1 dm³.' : 'One square metre is 10,000 cm².'),
          items,
        )
      }
      if (i % 2 === 0)
        return group(a + ' m', 'There are 100 cm, 1,000 mm and 0.001 km in one metre.', [
          a + 'm',
          a * 100 + 'cm',
          a * 1000 + 'mm',
          a / 1000 + 'km',
        ])
      const minutes = a * 15,
        pickFactor = pick(3, 10)
      return group(
        minutes + ' min',
        'Multiply hours by 60 to get minutes. Every minute is 60 seconds.',
        [
          minutes + 'min',
          minutes * 60 + 's',
          a / 4 + 'h',
          a * pickFactor + '/' + pickFactor * 4 + ' hr',
        ],
      )
    }),
  }
}

function angles(pick: PickInt, hard: boolean): Design {
  // Each tile gives two angles in a triangle. Every isosceles example
  // also fits one size class. Only the isosceles rule can use all four.
  const pool: Array<[number, number][]> = [[], [], [], []]
  for (let a = hard ? 7 : 15; a < 90; a += hard ? 1 : 5)
    for (let b = a + (hard ? 1 : 5); b < 175 - a; b += hard ? 1 : 5) {
      const c = 180 - a - b
      if (c < 5) continue
      const kind = c === a || c === b ? 3 : c === 90 ? 0 : c > 90 ? 1 : 2
      pool[kind].push([a, b])
    }
  const names = [
    'Missing angle is 90°',
    'Missing angle is obtuse',
    'Missing angle is acute',
    'Isosceles triangles',
  ]
  const links = [
    'The two shown add to 90°.',
    'The two shown add to less than 90°, leaving more than 90°.',
    'The two shown add to more than 90°, leaving less than 90°.',
    'Two angles are equal, sometimes after finding the third. Two equal angles mean two equal sides.',
  ]
  const rules = new Map<number, number[]>()
  const groups = pool.map((list, i) => {
    const pairs = shuffle(list, pick).slice(0, 4)
    if (i === 3) {
      const v = pick(2, 8) * 5
      pairs[2] = [v, v]
      pairs[3] = [45, 45]
    }
    const missing = pairs.map(([a, b]) => 180 - a - b)
    missing.forEach((c, j) => {
      const category = c === 90 ? 0 : c > 90 ? 1 : 2
      rules.set(category, [...(rules.get(category) ?? []), 4 * i + j])
    })
    return group(
      names[i],
      links[i] + ' Subtract both from 180° to get ' + missing.join('°, ') + '°.',
      pairs.map(([a, b]) => a + '°, ' + b + '°'),
    )
  })
  return {
    groups,
    clue: 'Two angles per triangle. Think about the missing angle and equal sides.',
    decoys: quartets(rules),
  }
}

function sequences(pick: PickInt, hard: boolean): Design {
  const groups = [
    ['Arithmetic', 'The first differences are constant.'],
    ['Geometric', 'Divide each term by the previous one. The ratio is constant.'],
    ['Fibonacci-style', 'Add the previous two terms to get the next one.'],
    ['Quadratic', 'The first differences change by a constant non-zero amount.'],
  ].map(([name, reason], i) => {
    const starts = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], pick).slice(0, 4)
    return group(
      name,
      reason,
      starts.map((a) => {
        const d = pick(2, 4) * (hard && pick(0, 1) ? -1 : 1)
        const b = a + Math.abs(d)
        const r = hard ? (pick(0, 1) ? -2 : 3) : 2
        const t = [
          [a, a + d, a + 2 * d, a + 3 * d],
          [a, a * r, a * r * r, a * r * r * r],
          [a, b, a + b, a + 2 * b],
          [a, b, a + 2 * Math.abs(d) + 1, a + 3 * Math.abs(d) + 3],
        ][i]
        return t.map(preview).join(',')
      }),
    )
  })
  // A Fibonacci-style sequence can also have constant second differences
  // over its first four terms. Include that competing rule in the cover test.
  const quadratic = [...sets[3]]
  groups[2].tiles.forEach((tile, i) => {
    const [a, b, c, d] = tile.split(',').map(Number)
    if (c - 2 * b + a === d - 2 * c + b) quadratic.push(8 + i)
  })
  quadratic.sort((a, b) => a - b)
  return {
    groups,
    clue: 'Match the rules behind the four-term sequences.',
    decoys: quartets(new Map([['quadratic', quadratic]])),
  }
}

function quadratics(pick: PickInt, hard: boolean): Design {
  if (!hard) return angles(pick, false)
  const roots = shuffle([1, 2, 3, 4, 5, 6, 7, 8], pick)
  const groups = [
    ['Repeated root', 'A perfect square has a single repeated root. The discriminant b² − 4ac is zero.'],
    [
      'Two positive roots',
      'The product is positive and the sum is positive. Both roots are real and different.',
    ],
    [
      'Opposite signs',
      'A negative constant gives a negative product, so the roots have opposite signs.',
    ],
    [
      'No real roots',
      'Complete the square. Each minimum is above zero, so the curve never crosses the x-axis.',
    ],
  ].map(([name, reason], i) =>
    group(
      name,
      reason,
      shuffle(roots, pick)
        .slice(0, 4)
        .map((r) => {
          const n = pick(1, 5)
          const [b, c] = [
            [-2 * r, r * r],
            [-2 * r - n, r * (r + n)],
            [n, -r * (r + n)],
            [-2 * r, r * r + n],
          ][i]
          return 'x²' + (b > 0 ? '+' : '') + term(b) + sign(c)
        }),
    ),
  )
  return { groups, clue: 'Set each quadratic equal to zero. Classify its real roots.' }
}

const cycle: Builder[] = [
  mixed,
  algebra,
  points,
  expressions,
  gradients,
  powers,
  units,
  sequences,
  quadratics,
]
export function puzzle(date: string, mode: Mode): Puzzle {
  const day = challengeNumber(date) - 1
  if (!Number.isInteger(day)) throw new RangeError('Invalid date')
  const hard = mode === 'Higher'
  const pick = random(Math.imul(day + 1, 0x9e3779b1) + (hard ? 13579 : 0))
  const round = Math.floor(day / cycle.length)
  const rotation = shuffle(
    cycle.map((_, i) => i),
    random(round * 311 + 15),
  )
  // Give round one the curated opening order, then shuffle after each cycle.
  const slot = ((day % cycle.length) + cycle.length) % cycle.length
  const previous =
    round === 1
      ? cycle.length - 1
      : shuffle(
          cycle.map((_, i) => i),
          random((round - 1) * 311 + 15),
        ).at(-1)
  if (rotation[0] === previous) [rotation[0], rotation[1]] = [rotation[1], rotation[0]]
  const index = round === 0 ? slot : rotation[slot]
  const build = cycle[index === 0 && hard ? 3 : index === 3 && hard ? 0 : index]
  for (let attempt = 0; attempt < 100; attempt++) {
    const design = build(pick, hard, round)
    const { groups, clue } = design
    const tiles = groups.flatMap((g) => g.tiles)
    if (groups.some((g) => g.tiles.length !== 4) || new Set(tiles).size !== 16) continue
    const decoys = design.decoys ?? []
    if (partitions([...sets, ...decoys]) !== 1) continue
    // Capture four visually similar tiles that span several connections.
    for (const symbol of [
      '√',
      '²',
      '÷',
      '/',
      '−',
      '+',
      '%',
      'x',
      'y',
      'm',
      'h',
      '0',
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
      '8',
      '9',
    ]) {
      const similar = indices.filter((i) => tiles[i].includes(symbol))
      if (similar.length < 4 || new Set(similar.map((i) => i >> 2)).size < 2) continue
      const set = shuffle(similar, pick).slice(0, 4)
      if (set.every((i) => i >> 2 === set[0] >> 2)) continue
      if (partitions([...sets, ...decoys, set]) === 1) decoys.push(set)
      if (decoys.length >= 4) break
    }
    if (decoys.length && partitions([...sets, ...decoys]) === 1)
      return { groups, clue, decoys, order: shuffle(indices, pick) }
  }
  throw Error('No playable board')
}
