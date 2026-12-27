import { random } from '../core.ts'
import { scramble, type Card } from './bank.ts'

export type Fact = Card & {
  id: string
  code: string
  higher: boolean
  supplied: boolean
  pieces?: string[]
  visual?: boolean
}
export const facts: Fact[] = []
function add(
  id: string,
  code: string,
  mode: 'F' | 'H' | 'FS' | 'HS',
  prompt: string,
  answer: string,
  reason: string,
  extra: Partial<Fact> = {},
) {
  facts.push({
    id,
    code,
    higher: mode.startsWith('H'),
    supplied: mode.endsWith('S'),
    prompt,
    answer,
    reason,
    ...extra,
  })
}
function choose(
  id: string,
  code: string,
  mode: Parameters<typeof add>[2],
  prompt: string,
  answers: string[],
  reason: string,
  extra: Partial<Fact> = {},
) {
  add(id, code, mode, prompt, answers[0], reason, {
    options: scramble(answers, random(facts.length * 137 + 421)),
    ...extra,
  })
}
// These short prompts request the expression only, using the displayed letters.
function write(
  id: string,
  code: string,
  mode: Parameters<typeof add>[2],
  prompt: string,
  answer: string,
  reason: string,
  forms: string[],
) {
  const simplify = (v: string) =>
    v
      .toLowerCase()
      .replaceAll('pi', 'π')
      .replace(/\s/g, '')
      .replaceAll('²', '^2')
      .replaceAll('³', '^3')
      .replaceAll('÷', '/')
      .replaceAll('½', '1/2')
      .replace(/(?<=[a-zπ0-9)])([·*×])(?=[a-zπ(0-9])/g, '')
  const accepted = [answer, ...forms].map(simplify)
  add(id, code, mode, prompt, answer, reason, {
    note: 'Enter the expression only. Use the letters shown.',
    accept: (v) => {
      if (v.length > 72 || !/^[0-9a-zπ\s×÷·*+()²³^/½]+$/i.test(v)) return 'invalid'
      const normal = simplify(v)
      if (/[×·*]/.test(normal)) return 'invalid'
      return accepted.includes(normal) ? 'correct' : 'wrong'
    },
  })
}
write(
  'rectangle',
  '2.11',
  'F',
  'Type the area of a rectangle with sides a and b.',
  'ab',
  'Multiply the two perpendicular lengths.',
  ['ba'],
)
write(
  'square',
  '2.11',
  'F',
  'Type the perimeter of a square of side s.',
  '4s',
  'Add the four equal sides.',
  ['s+s+s+s', 's4'],
)
write(
  'cube',
  '4.13',
  'F',
  'Type the volume of a cube of side x.',
  'x³',
  'Multiply three equal lengths.',
  ['xxx'],
)
write(
  'disc',
  '3.16',
  'FS',
  'Type the area of a circle of radius r.',
  'πr²',
  'Square the radius, then multiply by π.',
  ['r²π', 'πrr', 'rπr', 'rrπ'],
)
write(
  'rim',
  '3.16',
  'FS',
  'Type the circumference of a circle of diameter d.',
  'πd',
  'The circumference is π times the diameter.',
  ['dπ'],
)
write(
  'rate',
  '5.5',
  'F',
  'Type average speed using distance d and time t.',
  'd/t',
  'Speed measures distance per unit time.',
  [],
)
write(
  'density',
  '5.5',
  'F',
  'Type density using mass m and volume V.',
  'm/V',
  'Density measures mass per unit volume.',
  [],
)
write(
  'triangle',
  '2.11',
  'F',
  'Type the area of a triangle with base b and perpendicular height h.',
  'bh/2',
  'A triangle fills half the corresponding parallelogram.',
  ['hb/2', '1/2bh', '1/2hb', 'b/2h', 'h/2b', '(bh)/2', '(hb)/2', '0.5bh', '0.5hb', 'bh÷2'],
)
add('minutes', '1.3', 'F', 'How many seconds are there in one hour?', '3600', '60 minutes × 60 seconds.')
add(
  'square-units',
  '1.4',
  'F',
  'Complete the conversion. 1 m² = □ cm²',
  '10000',
  'Each side is 100 cm. Square the conversion factor.',
)
add(
  'cubic-units',
  '3.10',
  'F',
  'Complete the conversion. 1 cm³ = □ mm³',
  '1000',
  'A cube has three dimensions. Multiply by 10 three times.',
)
add(
  'litre',
  '1.4',
  'F',
  'Complete the conversion. 1 litre = □ cm³',
  '1000',
  '1 millilitre is 1 cubic centimetre.',
)
add(
  'line',
  '2.10',
  'F',
  'Adjacent angles making a straight line total how many degrees?',
  '180',
  'A straight line makes half a full turn.',
)
add(
  'point',
  '2.10',
  'F',
  'How many degrees are in a full turn?',
  '360',
  'Four right angles make a complete turn.',
)
add(
  'exterior',
  '4.11',
  'F',
  'One exterior angle at each vertex of a convex polygon sums to how many degrees?',
  '360',
  'Walking once around its edges turns you through a full circle.',
)
add(
  'quadrilateral',
  '4.11',
  'F',
  'How many degrees do the interior angles of a quadrilateral add to?',
  '360',
  'A diagonal splits a convex quadrilateral into two triangles.',
)
add(
  'power-zero',
  '4.2',
  'F',
  'If x ≠ 0, what is x⁰?',
  '1',
  'Divide any nonzero power of x by itself and subtract the exponents.',
)
add(
  'semicircle',
  '6.10',
  'H',
  'What angle in degrees does a diameter subtend at the circumference?',
  '90',
  'The angle at the centre is 180°. Halve it.',
)
add(
  'cyclic',
  '6.10',
  'H',
  'In a cyclic quadrilateral, opposite angles total how many degrees?',
  '180',
  'The intercepted arcs make a whole circle, and the inscribed angles halve that total.',
)
add(
  'tangent',
  '6.10',
  'H',
  'What angle in degrees does a tangent make with the radius at the point of contact?',
  '90',
  'The radius is perpendicular to the tangent there.',
)
add(
  'perp',
  '6.6',
  'H',
  'What is the product of the gradients of two perpendicular lines with finite gradients?',
  '-1',
  'One gradient is the negative reciprocal of the other.',
)
add(
  'period',
  '7.8',
  'H',
  'What is the smallest positive period of tan x in degrees?',
  '180',
  'The ratio of sine to cosine repeats after half a turn.',
)
choose(
  'trapezium',
  '3.18',
  'FS',
  'Parallel sides a and b are h apart. Which formula gives the trapezium’s area?',
  ['½(a + b)h', '(a + b)h', '½abh', 'a + b + h'],
  'Multiply the mean of the parallel lengths by the perpendicular height.',
)
choose(
  'circumference',
  '3.16',
  'FS',
  'Match the circle to its circumference.',
  ['2πr', 'πr²', 'πr', '2πr²'],
  'The diameter is twice the marked radius.',
  { diagram: { kind: 'circle', radius: 'r' } },
)
choose(
  'hypotenuse',
  '4.9',
  'FS',
  'Which formula matches this right-angled triangle?',
  ['c² = a² + b²', 'c = a + b', 'a² = c² + b²', 'c² = (a + b)²'],
  'The hypotenuse c lies opposite the right angle.',
  { diagram: { kind: 'triangle', base: 'a', height: 'b', hypotenuse: 'c' } },
)
choose(
  'area',
  '2.11',
  'F',
  'Remember the diagram, then select the area.',
  ['½ab', 'ab', '½ac', '½bc'],
  'Use the perpendicular sides a and b as base and height.',
  { diagram: { kind: 'triangle', base: 'a', height: 'b', hypotenuse: 'c' }, visual: true },
)
choose(
  'perimeter',
  '2.11',
  'F',
  'Remember the side labels, then select the perimeter.',
  ['2(w + h)', 'wh', 'w + h', '2wh'],
  'The rectangle has two sides of each length.',
  { diagram: { kind: 'rectangle', width: 'w', height: 'h' }, visual: true },
)
choose(
  'cylinder',
  '4.14',
  'F',
  'Which expression for a cylinder is incorrect? Use radius r and height h.',
  ['Volume = 2πrh', 'Base area = πr²', 'Volume = πr²h', 'Curved area = 2πrh'],
  'A volume uses the area of the base. 2πrh gives the curved surface area.',
)
choose(
  'mean',
  '2.14',
  'F',
  'Which average is found by adding all values and dividing by the number of values?',
  ['Mean', 'Median', 'Mode', 'Range'],
  'The median uses position. The mode uses frequency.',
)
choose(
  'prime',
  '1.11',
  'F',
  'Which condition defines a prime among positive integers?',
  [
    'Exactly two positive factors',
    'An odd integer',
    'No positive factors',
    'Exactly one positive factor',
  ],
  'The two factors are 1 and the number itself. This excludes 1.',
)
choose(
  'intercept',
  '5.15',
  'F',
  'In y = mx + c, what does c tell you?',
  ['The y-intercept', 'The gradient', 'The x-intercept', 'The reciprocal of m'],
  'At x = 0 the equation gives y = c.',
)
choose(
  'parallel',
  '4.10',
  'F',
  'A transversal cuts two parallel lines. Which statement is wrong?',
  [
    'Co-interior angles are always equal',
    'Alternate angles are equal',
    'Corresponding angles are equal',
    'Co-interior angles sum to 180°',
  ],
  'Co-interior angles are supplementary. They need not be equal.',
)
choose(
  'complement',
  '2.12',
  'F',
  'If P(A) = p, what is the probability that A does not happen?',
  ['1 − p', '1 + p', '1/p', '−p'],
  'The two probabilities sum to 1.',
)
choose(
  'union',
  '5.23',
  'FS',
  'What is P(A or B) when A and B can overlap?',
  ['P(A) + P(B) − P(A and B)', 'P(A) + P(B)', 'P(A) × P(B)', 'P(A) − P(B)'],
  'Adding counts the overlap twice, so subtract it once.',
)
choose(
  'factor',
  '5.7',
  'F',
  'Which identity is false?',
  ['(a + b)² = a² + b²', '(a − b)(a + b) = a² − b²', '(a − b)² = a² − 2ab + b²', 'a(b + c) = ab + ac'],
  'Expanding the square produces two cross terms. Include +2ab.',
)
choose(
  'reciprocal',
  '6.2',
  'H',
  'For x > 0, what does x⁻¹ mean?',
  ['1/x', '−x', '−1/x', 'x − 1'],
  'A negative exponent takes the reciprocal.',
)
choose(
  'sqrt',
  '6.2',
  'H',
  'For x > 0, which power of x gives its square root?',
  ['½', '2', '−2', '−½'],
  'Squaring multiplies the exponent by two, returning x.',
)
choose(
  'density-h',
  '7.16',
  'H',
  'In a histogram with unequal class widths, frequency is represented by…',
  ['Bar area', 'Bar height', 'Bar width', 'The midpoint'],
  'Height gives frequency density. Multiply by class width.',
)
choose(
  'quad',
  '7.4',
  'HS',
  'For ax² + bx + c = 0 with a ≠ 0, what goes under the square root in the quadratic formula?',
  ['b² − 4ac', 'b² + 4ac', '−b² − 4ac', 'b² − 2ac'],
  'The discriminant determines how many real solutions there are.',
)
choose(
  'conditional',
  '7.17',
  'HS',
  'For P(B) > 0, which expression always equals P(A and B)?',
  ['P(A given B) × P(B)', 'P(A) + P(B)', 'P(A) × P(B)', 'P(A given B) ÷ P(B)'],
  'Restrict to event B first and then use the conditional probability of A.',
)
choose(
  'sine',
  '7.12',
  'HS',
  'In the sine rule, a/sin A equals…',
  ['b/sin B', 'sin B/b', 'a/sin B', 'b/sin A'],
  'Match each side with its opposite angle.',
)
choose(
  'cosine',
  '7.13',
  'HS',
  'Complete the cosine rule. a² = b² + c² − □',
  ['2bc cos A', '2bc sin A', 'bc cos A', '2ab cos C'],
  'A is the angle between sides b and c.',
)
choose(
  'sin-area',
  '7.11',
  'HS',
  'Which formula uses the included angle C to find the triangle’s area?',
  ['½ab sin C', 'ab sin C', '½ab cos C', '½ac sin C'],
  'The perpendicular height relative to a is b sin C.',
)
choose(
  'centre',
  '6.10',
  'H',
  'For the same arc, how does the central angle compare with the angle at the circumference?',
  ['Twice as large', 'Half as large', 'Always equal', 'Always 90°'],
  'Both angles must stand on the same arc.',
)
for (const [i, name] of ['sin', 'cos', 'tan'].entries()) {
  const ratios = ['opposite / hypotenuse', 'adjacent / hypotenuse', 'opposite / adjacent']
  choose(
    'ratio-' + name,
    '5.19',
    'FS',
    'In a right-angled triangle, which ratio gives ' + name + ' θ for an acute angle θ?',
    [ratios[i], ...ratios.filter((_, j) => i !== j), 'hypotenuse / opposite'],
    'SOH CAH TOA pairs the side names relative to θ.',
  )
  const values = [
    ['0', '½', '√2/2', '√3/2', '1'],
    ['1', '√3/2', '√2/2', '½', '0'],
    ['0', '√3/3', '1', '√3'],
  ][i]
  values.forEach((answer, j) => {
    const angle = [0, 30, 45, 60, 90][j]
    const distractors = scramble(
      values.filter((v) => v !== answer),
      random(77 + i * 5 + j),
    )
    choose(
      name + angle,
      '5.20',
      i === 2 && angle === 0 ? 'H' : 'F',
      'Recall the exact value of ' + name + ' ' + angle + '°.',
      [answer, ...distractors.slice(0, 3)],
      i === 2
        ? 'Divide sin by cos at the same angle. At ' + angle + '° this gives ' + answer + '.'
        : 'For 0°, 30°, 45°, 60°, 90° use √n divided by 2. For ' +
            name +
            ' the values of n run ' +
            (i ? 'from 4 down to 0.' : 'from 0 up to 4.'),
    )
  })
}
function build(
  id: string,
  code: string,
  mode: Parameters<typeof add>[2],
  prompt: string,
  parts: string[],
  reason: string,
) {
  add(id, code, mode, prompt, parts.join(' '), reason, { pieces: parts })
}
build(
  'prism',
  '4.13',
  'FS',
  'Build the prism volume formula, starting with its cross-section.',
  ['Cross-section area', '×', 'length'],
  'The same area extends along the length of the prism.',
)
build(
  'indices',
  '4.2',
  'F',
  'Complete xᵃ × xᵇ. Build the exponent, starting with a.',
  ['a', '+', 'b'],
  'Multiplying same-base powers adds their indices.',
)
build(
  'divide',
  '4.2',
  'F',
  'Complete xᵃ ÷ xᵇ for x ≠ 0. Build the exponent.',
  ['a', '−', 'b'],
  'Division removes factors, so subtract their indices.',
)
build(
  'compound',
  '4.1',
  'FS',
  'Build the final amount after n years at r% annual compound interest. Put the starting principal P first.',
  ['P', '×', '(1 + r/100)', 'ⁿ'],
  'Multiply by the growth factor once per year.',
)
build(
  'independent',
  '5.22',
  'F',
  'For independent events, build P(A and B), starting with A.',
  ['P(A)', '×', 'P(B)'],
  'Independence means that knowing A occurred leaves the chance of B unchanged.',
)
build(
  'circle-eq',
  '8.9',
  'H',
  'Build the equation of a circle centred at the origin. Start with x².',
  ['x²', '+', 'y²', '=', 'r²'],
  'Every point has distance r from the origin.',
)

// Definitions and method checks that students often need partway through a longer problem.
choose(
  'median-definition',
  '2.14',
  'F',
  'An ordered list has an even number of values. How do you find its median?',
  [
    'Average the middle two',
    'Take the first middle value',
    'Find the most common value',
    'Halve the range',
  ],
  'Find the two central positions, add their values and divide by two.',
)
choose(
  'exclusive',
  '2.12',
  'F',
  'What does it mean if two events are mutually exclusive?',
  ['They cannot both happen', 'They have equal chances', 'One must happen', 'They are independent'],
  'There is no overlap. A single roll of a die cannot be both odd and even.',
)
choose(
  'gradient-rule',
  '5.14',
  'F',
  'Which calculation gives the gradient of a non-vertical line?',
  [
    'Change in y ÷ change in x',
    'Change in x ÷ change in y',
    'Change in x × change in y',
    'Change in y − change in x',
  ],
  'Measure the rise for each unit across. Use the same order of points for both changes.',
)
choose(
  'polygon-sum',
  '4.11',
  'F',
  'What is the sum of the interior angles of a convex n-sided polygon, in degrees?',
  ['180(n − 2)', '180n', '360/n', '180(n − 1)'],
  'Diagonals from one vertex split the polygon into n − 2 triangles.',
)
choose(
  'direct-line',
  '5.2',
  'F',
  'Which graph shows y directly proportional to x with a positive constant?',
  [
    'A rising straight line through (0, 0)',
    'A falling curve',
    'A horizontal line',
    'A rising line through (0, 1)',
  ],
  'The rule y = kx has constant gradient k and zero intercept.',
)
choose(
  'translated',
  '8.2',
  'H',
  'For a > 0, how does y = f(x + a) move the graph of y = f(x)?',
  ['Left by a', 'Right by a', 'Up by a', 'Down by a'],
  'The same input is reached when x is a units smaller.',
)
choose(
  'function-order',
  '7.9',
  'H',
  'In the composite function fg(x) = f(g(x)), which function acts on x first?',
  ['g', 'f', 'The inverse of g', 'The inverse of f'],
  'Work from the inside out. The output of g becomes the input of f.',
)
choose(
  'fractional-power',
  '6.2',
  'H',
  'For x > 0, what is x raised to the power 2/3?',
  [
    'The square of the cube root',
    'The cube of the square root',
    'Two thirds of x',
    'One third of x squared',
  ],
  'The denominator gives the root. The numerator gives the power.',
)
choose(
  'tangents',
  '6.10',
  'H',
  'Two tangents from P touch a circle at A and B. What must be true?',
  ['PA = PB', 'AB is a diameter', 'Angle APB is 90°', 'PA = AB'],
  'The two right triangles formed with the centre share a hypotenuse and have equal radii.',
)
choose(
  'same-segment',
  '6.10',
  'H',
  'A, B, C and D lie on a circle. C and D are on the same side of chord AB. Which angle must equal ACB?',
  ['ADB', 'ABD', 'BAD', 'ACD'],
  'Angles in the same segment are equal. Both ACB and ADB stand on chord AB.',
)
choose(
  'velocity-rule',
  '8.7',
  'H',
  'What does the signed area between a velocity–time graph and the time axis give?',
  ['Displacement', 'Acceleration', 'Average speed', 'Always the total distance'],
  'Area below the axis counts negatively. For total distance, count both areas positively.',
)
choose(
  'hist-height',
  '7.16',
  'H',
  'How do you calculate frequency density?',
  [
    'Frequency ÷ class width',
    'Class width ÷ frequency',
    'Frequency × class width',
    'Frequency ÷ midpoint',
  ],
  'Bar area represents frequency. Divide it by the width to get the height.',
)
choose(
  'area-scale',
  '6.8',
  'H',
  'A similar solid has length scale factor k > 0. What is its surface area scale factor?',
  ['k²', 'k³', 'k', '3k'],
  'Each face scales in two dimensions. Volume scales in three.',
)
