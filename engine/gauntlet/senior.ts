import { fraction, random, type PickInt } from '../core.ts'
import type { Family, Question } from './types.ts'

type Content = Omit<Question, 'grade' | 'family' | 'topic' | 'slug'>
const exact = 'Use a fraction or an exact decimal.'

function family(grade: number, name: string, topic: string, slug: string, make: (pick: PickInt) => Content): Family {
  const id = `g${grade}-${name}`
  return {
    id,
    grade,
    generate: seed => ({ family: id, grade, topic, slug, ...make(random(seed)) }),
  }
}

function choose<T>(pick: PickInt, options: readonly T[]) {
  return options[pick(0, options.length - 1)]
}

function ratio(n: number, d: number) {
  return (n < 0 ? '−' : '') + fraction(Math.abs(n), d)
}

function polynomial(a: number, b: number, c: number, letter = 'x') {
  let text = ''
  for (const [value, suffix] of [[a, letter + '²'], [b, letter], [c, '']] as const) {
    if (!value) continue
    text += text ? value < 0 ? ' − ' : ' + ' : value < 0 ? '−' : ''
    if (!suffix || Math.abs(value) !== 1) text += Math.abs(value)
    text += suffix
  }
  return text || '0'
}

const grade5 = [
  family(5, 'sale', 'Reverse percentages', 'reverse-percentages', pick => {
    const off = choose(pick, [10, 15, 20, 25, 30, 35, 40])
    const price = pick(2, 12) * 20
    const sale = price * (100 - off) / 100
    return {
      prompt: `After a ${off}% discount, a jacket costs £${sale}. Find the original price in pounds.`,
      answer: String(price), unit: '£',
      steps: [
        `The sale price is 100% − ${off}% = ${100 - off}% of the original price.`,
        `Scale back to 100% by calculating £${sale} ÷ ${100 - off} × 100 = £${price}.`,
      ],
    }
  }),

  family(5, 'eliminate', 'Simultaneous equations', 'simultaneous-equations', pick => {
    const x = pick(2, 10), y = pick(1, 7)
    const a = pick(2, 5), b = pick(2, 4), c = pick(1, 4)
    const u = a * x + b * y, v = c * x - b * y
    return {
      prompt: 'Use both equations to find x.',
      formula: `${a}x + ${b}y = ${u},  ${c === 1 ? '' : c}x − ${b}y = ${v}`,
      answer: String(x),
      steps: [
        `Add the equations. The ${b}y and −${b}y cancel.`,
        `${a + c}x = ${u} + (${v}) = ${u + v}, so x = ${u + v} ÷ ${a + c} = ${x}.`,
      ],
    }
  }),

  family(5, 'trig', 'Exact trigonometry', 'exact-trig-values', pick => {
    const length = pick(3, 20), opposite = pick(0, 1)
    const angle = opposite ? '30°' : '60°'
    const side = opposite ? 'opposite' : 'adjacent'
    const fn = opposite ? 'sin 30°' : 'cos 60°'
    return {
      prompt: `In a right-angled triangle, the side ${side} to the ${angle} angle is ${length} cm. Find the hypotenuse.`,
      diagram: { kind: 'triangle', base: opposite ? '' : String(length), height: opposite ? String(length) : '', angle, hypotenuse: '?' },
      answer: String(2 * length), unit: 'cm',
      steps: [
        `Use ${fn} = ${side} ÷ hypotenuse.`,
        `Since ${fn} = 1/2, the hypotenuse is 2 × ${length} = ${2 * length} cm.`,
      ],
    }
  }),

  family(5, 'garden', 'Quadratic expressions', 'expanding-and-factorising-quadratics', pick => {
    const a = pick(2, 4), b = pick(1, 6), c = pick(2, 8)
    const answer = polynomial(a, a * c + b, b * c)
    return {
      prompt: `A rectangle has sides (${a}x + ${b}) cm and (x + ${c}) cm. Give an expression in x for its area in cm².`,
      answer, variable: 'x',
      steps: [
        `Multiply the two side lengths to get (${a}x + ${b})(x + ${c}).`,
        `Expand to get ${a}x² + ${a * c}x + ${polynomial(0, b, 0)} + ${b * c}. Collect like terms to get ${answer}.`,
      ],
    }
  }),

  family(5, 'slope', 'Gradient of a line', 'gradient-of-a-line', pick => {
    const a = pick(1, 6), b = pick(2, 8), c = pick(2, 6), d = pick(1, 7)
    return {
      prompt: `A straight line passes through (−${a}, ${b}) and (${c}, −${d}). Find its gradient.`,
      answer: ratio(-b - d, a + c), instruction: exact,
      steps: [
        `Moving right, the change in x is ${c} − (−${a}) = ${a + c}. The change in y is −${d} − ${b} = −${d + b}.`,
        `Divide the change in y by the change in x. The gradient is −${d + b} ÷ ${a + c} = ${ratio(-d - b, a + c)}.`,
      ],
    }
  }),

  family(5, 'sector', 'Sector area', 'sector-areas-and-arc-lengths', pick => {
    const radius = pick(3, 15), angle = choose(pick, [45, 60, 72, 90, 120, 135, 150])
    const answer = fraction(angle * radius ** 2, 360)
    return {
      prompt: `A sector has radius ${radius} cm and angle ${angle}°. Its area is kπ cm². Find k.`,
      diagram: { kind: 'circle', radius: `${radius}`, angle: `${angle}°` },
      answer, instruction: exact,
      steps: [
        `The full circle has area π × ${radius}² = ${radius ** 2}π cm².`,
        `The sector takes ${fraction(angle, 360)} of the circle. So k = ${fraction(angle, 360)} × ${radius ** 2} = ${answer}.`,
      ],
    }
  }),
]

const grade6 = [
  family(6, 'dimensions', 'Solving quadratics', 'solving-quadratics', pick => {
    const w = pick(3, 11), d = pick(2, 8), l = w + d
    return {
      prompt: `A rectangular mural has area ${l * w} m². Its length is ${d} m greater than its width. Find its length.`,
      answer: String(l), unit: 'm',
      steps: [
        `For width x, the area gives x(x + ${d}) = ${l * w}.`,
        `Rearrange and factorise. x² + ${d}x − ${l * w} = (x − ${w})(x + ${l}) = 0.`,
        `A width must be positive, so x = ${w}. The length is ${w} + ${d} = ${l} m.`,
      ],
    }
  }),

  family(6, 'powers', 'Fractional indices', 'fractional-and-negative-indices', pick => {
    const root = pick(2, 8), k = pick(2, 15)
    return {
      prompt: 'Evaluate this exactly.',
      formula: `${k} × ${root ** 3}^(−2/3)`,
      answer: fraction(k, root ** 2), instruction: exact,
      steps: [
        `Take the cube root of ${root ** 3} to get ${root}, then square it to get ${root ** 2}.`,
        `The negative power takes the reciprocal. Multiply by ${k} to get ${fraction(k, root ** 2)}.`,
      ],
    }
  }),

  family(6, 'draws', 'Probability trees', 'probability-trees', pick => {
    const red = pick(2, 9), blue = pick(2, 8), n = red + blue
    const answer = fraction(2 * red * blue, n * (n - 1))
    return {
      prompt: `A bag holds ${red} red and ${blue} blue beads. Two are drawn at random without replacement. Find the probability of one of each colour.`,
      answer, instruction: exact,
      steps: [
        `Red then blue has probability ${red}/${n} × ${blue}/${n - 1}. One fewer bead remains for the second draw.`,
        `Blue then red has the same probability. Add both orders to get 2 × ${red * blue}/${n * (n - 1)} = ${answer}.`,
      ],
    }
  }),

  family(6, 'enlarge', 'Negative enlargement', 'enlarging-with-negative-scale-factors', pick => {
    const centre = pick(1, 5), y = pick(1, 6), factor = pick(2, 5), dx = pick(1, 6), dy = pick(1, 4)
    const imageX = centre - factor * dx
    return {
      prompt: `An enlargement with centre (${centre}, ${y}) and scale factor −${factor} maps A to (${imageX}, ${y + dy * factor}). Find the original x-coordinate of A.`,
      answer: String(centre + dx),
      steps: [
        `The image is ${factor * dx} units left of the centre. Its horizontal displacement is −${factor * dx}.`,
        `Divide by −${factor} to get ${dx} units right of the centre. The original x-coordinate is ${centre} + ${dx} = ${centre + dx}.`,
      ],
    }
  }),

  family(6, 'perpendicular', 'Perpendicular lines', 'parallel-and-perpendicular-lines', pick => {
    const m = pick(2, 6), b = pick(1, 7), x = pick(1, 6), y = pick(1, 9)
    const answer = polynomial(0, -m, y + m * x)
    return {
      prompt: `A line through (${x}, ${y}) is perpendicular to y = x/${m} + ${b}. Give an expression for y in terms of x.`,
      variable: 'x', answer,
      steps: [
        `The given gradient is 1/${m}. Its negative reciprocal is −${m}.`,
        `Put (${x}, ${y}) into y = −${m}x + c. Then c = ${y} + ${m} × ${x} = ${y + m * x}.`,
        `The line is y = ${answer}.`,
      ],
    }
  }),

  family(6, 'similar', 'Similar solids', 'similar-shapes-area-and-volume', pick => {
    const a = pick(2, 5), b = a + pick(1, 3), k = pick(2, 7)
    return {
      prompt: `Two similar solids have surface areas in the ratio ${a * a} : ${b * b}. The smaller has volume ${k * a ** 3} cm³. Find the larger volume.`,
      answer: String(k * b ** 3), unit: 'cm³',
      steps: [
        `Take square roots to get the length ratio ${a} : ${b}. Cube this for the volume ratio ${a ** 3} : ${b ** 3}.`,
        `The larger volume is ${k * a ** 3} ÷ ${a ** 3} × ${b ** 3} = ${k * b ** 3} cm³.`,
      ],
    }
  }),
]

const grade7 = [
  family(7, 'surd', 'Rationalising surds', 'surds', pick => {
    const [n, b] = choose(pick, [[5, 1], [6, 2], [7, 2], [10, 2], [11, 3], [13, 3], [14, 3]])
    const a = pick(2, 8), top = a * (n - b ** 2)
    return {
      prompt: 'The constants a and b are integers. Find a.',
      formula: `${top}/(√${n} + ${b}) = a√${n} − b`,
      answer: String(a),
      steps: [
        `Multiply the top and bottom by √${n} − ${b}. The denominator becomes ${n} − ${b}² = ${n - b ** 2}.`,
        `The result is ${a}(√${n} − ${b}) = ${a}√${n} − ${a * b}, so a = ${a}.`,
      ],
    }
  }),

  family(7, 'fractions', 'Algebraic fractions', 'algebraic-fractions', pick => {
    const b = pick(2, 5), d = pick(1, b - 1), k = pick(1, 3), x = 2 * b + pick(2, 6)
    // Both fractions equal k + 1 at the chosen x. Their x² terms cancel.
    const a = k * x - (k + 1) * b, c = k * x - (k + 1) * d
    return {
      prompt: 'Find x.',
      formula: `(x + ${a})/(x − ${b}) = (x + ${c})/(x − ${d})`,
      answer: String(x),
      steps: [
        `Exclude ${b} and ${d}, which give zero denominators. Cross-multiply to get (x + ${a})(x − ${d}) = (x + ${c})(x − ${b}).`,
        `Expand both sides and cancel x². This leaves ${polynomial(0, a - d, -a * d)} = ${polynomial(0, c - b, -b * c)}.`,
        `Collect terms to get ${polynomial(0, c - b - a + d, 0)} = ${b * c - a * d}, so x = ${x}.`,
      ],
    }
  }),

  family(7, 'compose', 'Composite functions', 'inverse-and-composite-functions', pick => {
    const a = pick(2, 4), b = pick(1, 5), k = pick(2, 6)
    const answer = polynomial(a * (a - 1), -2 * a * b, b ** 2 + (a - 1) * k + b)
    return {
      prompt: 'Find an expression in x for f(g(x)) − g(f(x)).',
      formula: `f(x) = x² − ${k},  g(x) = ${a}x − ${b}`,
      variable: 'x', answer,
      steps: [
        `f(g(x)) = (${a}x − ${b})² − ${k} = ${polynomial(a ** 2, -2 * a * b, b ** 2 - k)}.`,
        `g(f(x)) = ${a}(x² − ${k}) − ${b} = ${polynomial(a, 0, -a * k - b)}.`,
        `Subtract the whole second expression to get ${answer}.`,
      ],
    }
  }),

  family(7, 'cosine', 'Cosine rule', 'the-cosine-rule', pick => {
    const a = pick(3, 10), b = a + pick(1, 5), obtuse = pick(0, 1)
    const angle = obtuse ? 120 : 60, n = a * a + b * b + (obtuse ? 1 : -1) * a * b
    return {
      prompt: `Two sides of a triangle measure ${a} cm and ${b} cm. The angle between them is ${angle}°. The third side measures √n cm. Find n.`,
      answer: String(n),
      steps: [
        `The cosine rule gives n = ${a}² + ${b}² − 2 × ${a} × ${b} × cos ${angle}°.`,
        `Since cos ${angle}° = ${obtuse ? '−' : ''}1/2, n = ${a ** 2 + b ** 2} ${obtuse ? '+' : '−'} ${a * b} = ${n}.`,
      ],
    }
  }),

  family(7, 'given', 'Conditional probability', 'conditional-probability', pick => {
    const red = pick(2, 8), blue = pick(2, 8)
    const both = red * (red - 1) / 2, mixed = red * blue
    return {
      prompt: `Two balls are chosen at random without replacement from ${red} red and ${blue} blue balls. Given that at least one is red, find the probability both are red.`,
      answer: fraction(both, both + mixed), instruction: exact,
      steps: [
        `Count unordered pairs. There are ${red} × ${red - 1} ÷ 2 = ${both} red pairs and ${red} × ${blue} = ${mixed} mixed pairs.`,
        `Exclude all-blue pairs. Of ${both + mixed} possible pairs left, ${both} are both red. The probability is ${fraction(both, both + mixed)}.`,
      ],
    }
  }),

  family(7, 'inverse', 'Inverse proportion', 'direct-and-inverse-proportion-grade-7', pick => {
    const a = pick(2, 7), b = a + pick(1, 5), k = pick(3, 9)
    return {
      prompt: `T is inversely proportional to √m. As m increases from ${a ** 2} to ${b ** 2}, T decreases by ${k * (b - a)}. Find the new value of T.`,
      answer: String(k * a),
      steps: [
        `The square roots are ${a} and ${b}. Since T is inversely proportional, old T : new T = ${b} : ${a}.`,
        `The drop of ${k * (b - a)} corresponds to ${b - a} ratio ${b - a === 1 ? 'part' : 'parts'}. Each part is ${k}.`,
        `New T = ${a} × ${k} = ${a * k}.`,
      ],
    }
  }),
]

const grade8 = [
  family(8, 'minimum', 'Completing the square', 'completing-the-square', pick => {
    const a = pick(2, 5), h = pick(2, 6), k = pick(1, 12)
    return {
      prompt: 'Find the minimum value of y for real x.',
      formula: `y = ${polynomial(a, -2 * a * h, k)}`,
      answer: String(k - a * h ** 2),
      steps: [
        `Take out ${a} from the first two terms. Inside, x² − ${2 * h}x = (x − ${h})² − ${h ** 2}.`,
        `So y = ${a}(x − ${h})² − ${a * h ** 2} + ${k}. The square is smallest at x = ${h}.`,
        `The minimum is ${k} − ${a * h ** 2} = ${k - a * h ** 2}.`,
      ],
    }
  }),

  family(8, 'vector', 'Vector ratios', 'vectors-proof-questions', pick => {
    const p = pick(2, 6), q = p + pick(1, 5)
    const [a, b] = choose(pick, [[1, 2], [2, 3], [3, 2], [4, 3], [3, 5], [5, 2]])
    const answer = fraction(b * p + a * q, a + b)
    return {
      prompt: `In triangle OAB, OA = ${p}a and OB = ${q}b are vectors. D divides AB in the ratio AD : DB = ${a} : ${b}. If OD = ua + vb, find u + v.`,
      diagram: { kind: 'vector', parts: [a, b] },
      answer, instruction: exact,
      steps: [
        `AB = ${q}b − ${p}a. To get from A to D take ${a}/${a + b} of this vector.`,
        `OD = ${p}a + ${a}/${a + b} × (${q}b − ${p}a) = (${b * p}a + ${a * q}b)/${a + b}.`,
        `So u + v = (${b * p} + ${a * q})/${a + b} = ${answer}.`,
      ],
    }
  }),

  family(8, 'tangent', 'Circle tangents', 'perpendicular-lines-and-the-equation-of-a-tangent', pick => {
    const x = pick(2, 9), y = pick(2, 9), r2 = x * x + y * y
    return {
      prompt: `The tangent to x² + y² = ${r2} at P(${x}, ${y}) meets the x-axis at T. Find the distance OT from the origin.`,
      diagram: { kind: 'tangent', point: `(${x}, ${y})` },
      answer: fraction(r2, x), instruction: exact,
      steps: [
        `OP has gradient ${y}/${x}, so the perpendicular tangent has gradient −${x}/${y}.`,
        `Write the tangent as ${x}x + ${y}y = c. Substitute P to get c = ${x}² + ${y}² = ${r2}.`,
        `At T, y = 0. So OT = ${r2} ÷ ${x} = ${fraction(r2, x)}.`,
      ],
    }
  }),

  family(8, 'sequence', 'Quadratic sequences', 'the-nth-term-of-a-quadratic-sequence', pick => {
    const a = pick(2, 5), b = pick(2, 2 * a), c = pick(2, 8)
    const terms = [1, 2, 3, 4, 5].map(n => a * n ** 2 - b * n + c)
    const answer = polynomial(a, -b, c, 'n')
    return {
      prompt: 'Find the nth term of this quadratic sequence, starting at n = 1.',
      formula: terms.join(', ') + ', …',
      variable: 'n', answer,
      steps: [
        `The first differences are ${terms.slice(1).map((t, i) => t - terms[i]).join(', ')}. The second difference is ${2 * a}, so start with ${a}n².`,
        `Subtract ${a}n² from each term to leave ${terms.map((t, i) => t - a * (i + 1) ** 2).join(', ')}. This has nth term −${b}n + ${c}.`,
        `Combine the parts to get ${answer}.`,
      ],
    }
  }),

  family(8, 'reflections', 'Transforming graphs', 'transforming-graphs-y-f-x', pick => {
    const h = pick(2, 7), k = pick(3, 9), a = pick(2, 4), b = pick(1, 6), c = pick(2, 6)
    return {
      prompt: `The graph of y = f(x) has a unique maximum at (${h}, ${k}). The transformed curve has its minimum at (u, v). Find u + v.`,
      formula: `y = ${c} − f(${a}x − ${b})`,
      answer: ratio(h + b + a * (c - k), a), instruction: exact,
      steps: [
        `Subtracting f makes its maximum a minimum. Its input must be ${h}, so ${a}u − ${b} = ${h} and u = ${fraction(h + b, a)}.`,
        `The new height is v = ${c} − ${k} = ${c - k}. Hence u + v = ${ratio(h + b + a * (c - k), a)}.`,
      ],
    }
  }),

  family(8, 'interval', 'Quadratic inequalities', 'quadratic-inequalities', pick => {
    const a = pick(2, 5), k = pick(1, 5), p = a * k + 1, q = pick(k + 2, k + 7)
    return {
      prompt: 'How many integers satisfy this inequality?',
      formula: `${polynomial(a, p - a * q, -p * q)} < 0`,
      answer: String(k + q),
      steps: [
        `Factorise to get (${a}x + ${p})(x − ${q}) < 0.`,
        `The parabola opens upwards, so it is negative between the roots. We need −${p}/${a} < x < ${q}.`,
        `The integers run from −${k} to ${q - 1} inclusive, giving ${k + q} values.`,
      ],
    }
  }),
]

// Restrict the unknown-colour problems to quadratics with two positive
// integer roots. Students must use the extra information to choose one.
const bags: [number, number, number][] = []
for (let red = 3; red <= 14; red++) {
  for (let blue = red + 1; blue <= 40; blue++) {
    const other = red * (red - 1) / blue
    if (Number.isInteger(other)) bags.push([red, blue, other])
  }
}

const grade9 = [
  family(9, 'touch', 'Tangency and quadratics', 'quadratic-simultaneous-equations', pick => {
    const h = pick(3, 8), b = pick(2, 2 * h - 1), c = pick(1, h ** 2 - 1)
    return {
      prompt: 'The line is tangent to the parabola. Its gradient m is positive. Find m.',
      formula: `y = mx − ${h ** 2 - c},  y = ${polynomial(1, b, c)}`,
      answer: String(b + 2 * h),
      steps: [
        `Equate the two expressions for y. This gives x² + (${b} − m)x + ${h ** 2} = 0.`,
        `A tangent gives one repeated root. The quadratic must be (x + ${h})² or (x − ${h})².`,
        `Compare coefficients of x. Then ${b} − m = ±${2 * h}, giving m = −${2 * h - b} or ${b + 2 * h}. Only ${b + 2 * h} is positive.`,
      ],
    }
  }),

  family(9, 'bag', 'Probability equations', 'probability-equation-questions', pick => {
    const [r, n, other] = choose(pick, bags)
    const p = fraction(2 * r * n, (r + n) * (r + n - 1))
    return {
      prompt: `A bag holds ${r} red balls and n blue balls, with n > ${r}. Two are drawn at random without replacement. The probability of different colours is ${p}. Find n.`,
      answer: String(n),
      steps: [
        `Count both orders, red then blue or blue then red. Their total probability is ${2 * r}n / ((n + ${r})(n + ${r - 1})).`,
        `Equate this to ${p} and clear the denominator. This gives (n + ${r})(n + ${r - 1}) = ${n + other + 2 * r - 1}n.`,
        `Expand to get n² − ${n + other}n + ${r * (r - 1)} = 0, so (n − ${other})(n − ${n}) = 0.`,
        `Only n = ${n} satisfies n > ${r}.`,
      ],
    }
  }),

  family(9, 'cone', 'Cone geometry', 'spheres-and-cones', pick => {
    const [a, b, c] = choose(pick, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]])
    const scale = pick(1, Math.min(5, Math.floor(39 / c))), swap = pick(0, 1)
    const r = (swap ? a : b) * scale, h = (swap ? b : a) * scale, l = c * scale
    const s = r * (r + l), answer = fraction(r ** 2 * h, 3)
    return {
      prompt: `A right circular cone has slant height ${l} cm and total surface area ${s}π cm², including the base. Its volume is kπ cm³. Find k.`,
      answer, instruction: exact,
      steps: [
        `Add the base and curved areas, then divide by π. The radius r satisfies r² + ${l}r = ${s}.`,
        `Factorise to get (r − ${r})(r + ${r + l}) = 0. Take the positive radius ${r} cm.`,
        `The perpendicular height is √(${l}² − ${r}²) = ${h} cm by Pythagoras.`,
        `Volume is πr²h/3, so k = ${r}² × ${h} ÷ 3 = ${answer}.`,
      ],
    }
  }),

  family(9, 'identity', 'Algebraic identities', 'proof', pick => {
    const a = pick(2, 8), b = pick(2, 6)
    return {
      prompt: `For a non-zero real number x, x − ${b}/x = ${a}. Find the exact value below without solving for x.`,
      formula: `x³ − ${b ** 3}/x³`,
      answer: String(a ** 3 + 3 * b * a),
      steps: [
        `Let u = x and v = ${b}/x. Then u − v = ${a} and uv = ${b}.`,
        'Expand the cube and regroup to get (u − v)³ = u³ − v³ − 3uv(u − v).',
        `So u³ − v³ = ${a}³ + 3 × ${b} × ${a} = ${a ** 3 + 3 * b * a}.`,
      ],
    }
  }),

  family(9, 'intersections', 'Intersections and area', 'quadratic-simultaneous-equations', pick => {
    const a = pick(2, 5), b = a + pick(1, 4), m = b - a + pick(1, 5), c = a * b + pick(1, 10)
    const answer = fraction(c * (a + b), 2)
    return {
      prompt: 'The line meets the parabola at A and B. O is the origin. Find the area of triangle OAB.',
      formula: `y = ${polynomial(0, m, c)},  y = ${polynomial(1, m + a - b, c - a * b)}`,
      answer, unit: 'units²',
      steps: [
        `Equating the two gives ${polynomial(1, a - b, -a * b)} = 0. Factorise to get (x + ${a})(x − ${b}) = 0.`,
        `The line crosses the y-axis at C(0, ${c}), between A and B since −${a} < 0 < ${b}.`,
        `Split OAB along OC. Both triangles have base ${c} and their perpendicular heights are ${a} and ${b}.`,
        `The area is ${c} × (${a} + ${b}) ÷ 2 = ${answer} square units.`,
      ],
    }
  }),

  family(9, 'twice', 'Composite equations', 'inverse-and-composite-functions', pick => {
    const b = pick(2, 6), p = pick(1, 6), q = b + 1 + p, a = p * q
    return {
      prompt: 'Find the positive difference between the two real solutions of f(f(x)) = x.',
      formula: `f(x) = (x + ${a})/(x − ${b})`,
      answer: String(q + p),
      steps: [
        `Substitute f(x) into itself. Multiply the top and bottom by (x − ${b}) to get (${polynomial(0, 1 + a, a * (1 - b))})/(${polynomial(0, 1 - b, a + b * b)}).`,
        `Set this equal to x. Cross-multiply, collect terms and divide by ${b - 1} to get x² − ${b + 1}x − ${a} = 0.`,
        `Factorise as (x + ${p})(x − ${q}) = 0. Both values are allowed since f(−${p}) = −${p} and f(${q}) = ${q}.`,
        `The difference is ${q} − (−${p}) = ${q + p}.`,
      ],
    }
  }),

  family(9, 'factors', 'HCF and LCM reasoning', 'prime-factors-hcf-and-lcm', pick => {
    const [a, b, c] = choose(pick, [[2, 3, 5], [2, 3, 7], [2, 3, 11], [2, 5, 7], [3, 5, 7], [3, 5, 11], [2, 7, 11]])
    const h = pick(2, 7), product = a * b * c
    return {
      prompt: `Two positive integers have HCF ${h} and LCM ${h * product}. What is the smallest possible sum of the two integers?`,
      answer: String(h * (a * b + c)),
      steps: [
        `Divide both integers by ${h}. The results have no common prime factors, so their product equals their LCM, ${h * product} ÷ ${h} = ${product}.`,
        `Since ${product} = ${a} × ${b} × ${c}, the possible pairs are (1, ${product}), (${a}, ${b * c}), (${b}, ${a * c}) and (${c}, ${a * b}).`,
        `The smallest sum is ${a * b + c}. Scale back up to give ${h} × ${a * b + c} = ${h * (a * b + c)}.`,
      ],
    }
  }),
]

export const senior: Family[] = [...grade5, ...grade6, ...grade7, ...grade8, ...grade9]
