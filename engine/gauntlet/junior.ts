import { fraction, gcd, random, type PickInt } from '../core.ts'
import type { Family, Question } from './types.ts'

type Content = Omit<Question, 'grade' | 'family' | 'topic' | 'slug' | 'answer'> & { answer: string | number }
function family(grade: number, name: string, topic: string, slug: string, make: (pick: PickInt) => Content): Family {
  const id = `g${grade}-${name}`
  return {
    id, grade,
    generate(seed) {
      const q = make(random(seed))
      return { grade, family: id, topic, slug, ...q, answer: signed(q.answer) }
    },
  }
}

const exact = 'Use a fraction or an exact decimal.'
const signed = (n: number | string) => String(n).replaceAll('-', '−')
const twoDigits = (n: number) => String(n).padStart(2, '0')
function simplify(n: number, d: number) {
  const factor = gcd(n, d)
  return factor === 1 ? [] : [`Divide top and bottom by ${factor} to get ${fraction(n, d)}.`]
}

export const junior: Family[] = [
  // Grade 1. Start with one idea at a time and familiar units.
  family(1, 'subtract', 'Subtraction', 'addition-and-subtraction', pick => {
    const a = 10 * pick(5, 9) + pick(1, 5)
    const b = 10 * pick(1, 3) + pick(6, 9)
    const ones = b % 10
    return {
      prompt: 'Work out', formula: `${a} − ${b}`, answer: a - b,
      steps: [
        `Take away the tens first. ${a} − ${b - ones} = ${a - b + ones}.`,
        `Now take away the units. ${a - b + ones} − ${ones} = ${a - b}.`,
      ],
    }
  }),
  family(1, 'crates', 'Multiplication', 'multiplication-and-division', pick => {
    const boxes = pick(3, 10), each = pick(4, 12)
    return {
      prompt: `There are ${boxes} full crates of ${each} bottles each. How many bottles are there?`,
      answer: boxes * each, unit: 'bottles',
      steps: ['Each crate is an equal group, so multiply the number of crates by the number in one group.', `${boxes} × ${each} = ${boxes * each} bottles.`],
    }
  }),
  family(1, 'clock', 'Time', 'time', pick => {
    const hour = pick(8, 20), start = 5 * pick(4, 11), finish = 5 * pick(1, 3)
    const next = twoDigits(hour + 1) + ':00'
    return {
      prompt: `A train leaves at ${twoDigits(hour)}:${start} and arrives at ${twoDigits(hour + 1)}:${twoDigits(finish)}. How long is the journey in minutes?`,
      answer: 60 - start + finish, unit: 'min',
      steps: [`It takes 60 − ${start} = ${60 - start} minutes to reach ${next}.`, `Add the ${finish} minutes after ${next}. The journey takes ${60 - start + finish} minutes.`],
    }
  }),
  family(1, 'ribbon', 'Metric units', 'metric-conversions', pick => {
    const metres = pick(1, 9), cm = pick(1, 99)
    return {
      prompt: `A ribbon is ${metres} m ${cm} cm long. How many centimetres is that altogether?`,
      answer: 100 * metres + cm, unit: 'cm',
      steps: [`Each metre is 100 cm, so ${metres} m is ${100 * metres} cm.`, `Add the spare centimetres. ${100 * metres} + ${cm} = ${100 * metres + cm} cm.`],
    }
  }),
  family(1, 'shaded', 'Writing fractions', 'writing-simplifying-and-ordering-fractions', pick => {
    const total = pick(4, 12), filled = pick(1, total - 1)
    return {
      prompt: 'What fraction of the strip is shaded?', diagram: { kind: 'strip', total, filled },
      answer: fraction(filled, total), instruction: 'Use / between the top and bottom numbers.',
      steps: [`The strip has ${total} equal parts, so the denominator is ${total}.`, `Count ${filled} shaded out of ${total}. The fraction is ${filled}/${total}.`, ...simplify(filled, total)],
    }
  }),
  family(1, 'rounding', 'Rounding', 'rounding', pick => {
    const base = 10 * pick(12, 97), units = pick(1, 9)
    const answer = base + (units < 5 ? 0 : 10)
    return {
      prompt: `Round ${base + units} to the nearest ten.`, answer,
      steps: [`The two neighbouring tens are ${base} and ${base + 10}.`, `The units digit is ${units}. Round ${units < 5 ? 'down' : 'up'} to ${answer}.`],
    }
  }),
  family(1, 'operations', 'Order of operations', 'bidmas', pick => {
    const a = pick(2, 20), b = pick(2, 9), c = pick(3, 9)
    return {
      prompt: 'Work out', formula: `${a} + ${b} × ${c}`, answer: a + b * c,
      steps: [`Multiply before you add. ${b} × ${c} = ${b * c}.`, `Now add. ${a} + ${b * c} = ${a + b * c}.`],
    }
  }),
  family(1, 'bike-icons', 'Pictograms', 'pictograms', pick => {
    const icons = pick(3, 8), value = pick(2, 9)
    return {
      prompt: 'How many bikes does the top row represent?', diagram: { kind: 'pictogram', icons, value },
      answer: icons * value, unit: 'bikes',
      steps: [`The top row has ${icons} symbols. Each stands for ${value} bikes.`, `That gives ${icons} × ${value} = ${icons * value} bikes.`],
    }
  }),

  // Grade 2. Choose a method from a short story or read a diagram.
  family(2, 'percent', 'Simple percentages', 'percentages', pick => {
    const divisor = [2, 4, 5, 10][pick(0, 3)]
    const n = pick(6, 36)
    return {
      prompt: 'Work out', formula: `${100 / divisor}% of ${n * divisor}`, answer: n,
      steps: [`${100 / divisor}% means ${100 / divisor}/100, which is 1/${divisor}.`, `Divide into ${divisor} equal parts. ${n * divisor} ÷ ${divisor} = ${n}.`],
    }
  }),
  family(2, 'freezer', 'Negative numbers', 'negative-numbers', pick => {
    const room = pick(2, 10), below = pick(3, 19)
    return {
      prompt: `A freezer starts at ${room}°C. Its temperature falls by ${room + below}°C. What is the new temperature?`,
      answer: -below, unit: '°C',
      steps: [`A fall of ${room}°C takes it to zero.`, `It falls another ${room + below} − ${room} = ${below} degrees, reaching −${below}°C.`],
    }
  }),
  family(2, 'fraction-part', 'Fractions of amounts', 'fractions-of-an-amount', pick => {
    const d = [3, 5, 7, 9][pick(0, 3)], n = d - 1, part = pick(4, 21)
    return {
      prompt: 'Work out', formula: `${n}/${d} of ${d * part}`, answer: n * part,
      steps: [`One part is ${d * part} ÷ ${d} = ${part}.`, `Take ${n} parts. ${n} × ${part} = ${n * part}.`],
    }
  }),
  family(2, 'straight', 'Angles on a line', 'angles', pick => {
    const degrees = pick(36, 87) + (pick(0, 1) ? 58 : 0)
    return {
      prompt: 'Find the missing angle on this straight line.', diagram: { kind: 'angle', degrees },
      answer: 180 - degrees, unit: '°',
      steps: ['The two angles meet on a straight line, so they add up to 180°.', `The missing angle is 180° − ${degrees}° = ${180 - degrees}°.`],
    }
  }),
  family(2, 'floor', 'Area of a rectangle', 'area-and-perimeter', pick => {
    const width = pick(6, 15), height = pick(2, Math.min(9, width - 1))
    return {
      prompt: 'Find the area of this rectangular floor.',
      diagram: { kind: 'rectangle', width: `${width} m`, height: `${height} m` },
      answer: width * height, unit: 'm²',
      steps: ['Multiply the length by the width to find the area.', `${width} × ${height} = ${width * height}. The area is ${width * height} m².`],
    }
  }),
  family(2, 'marbles', 'Probability', 'probability-grade-2', pick => {
    const red = pick(2, 13), blue = pick(3, 15)
    return {
      prompt: `A bag holds only ${red} red and ${blue} blue marbles. One is chosen at random. What is the probability it is red?`,
      instruction: exact, answer: fraction(red, red + blue),
      steps: [`There are ${red} + ${blue} = ${red + blue} marbles in total.`, `${red} are red. The probability is ${red}/${red + blue}.`, ...simplify(red, red + blue)],
    }
  }),
  family(2, 'book-bars', 'Bar charts', 'bar-charts', pick => {
    const a = pick(1, 4), b = pick(2, 7), c = pick(5, 8), step = pick(2, 5)
    return {
      prompt: 'How many more books did class C read than class A?',
      diagram: { kind: 'bars', counts: [a * step, b * step, c * step], step },
      answer: (c - a) * step, unit: 'books',
      steps: [`Each interval represents ${step} books. Class C read ${c * step} and class A read ${a * step}.`, `Subtract to compare. ${c * step} − ${a * step} = ${(c - a) * step} books.`],
    }
  }),
  family(2, 'one-step', 'One-step equations', 'solving-one-step-equations', pick => {
    const d = pick(2, 9), n = pick(3, 14)
    return {
      prompt: 'Find x.', formula: `x ÷ ${d} = ${n}`, answer: n * d,
      steps: [`Undo division by ${d} by multiplying both sides by ${d}.`, `x = ${n} × ${d} = ${n * d}.`],
    }
  }),

  // Grade 3. Combine two ideas, including a signed substitution and a reverse mean.
  family(3, 'prize', 'Sharing in a ratio', 'ratio', pick => {
    const a = pick(2, 5), b = pick(a + 1, 9), each = pick(4, 19), total = (a + b) * each
    return {
      prompt: `Eva and Jamal share £${total} in the ratio ${a} : ${b} respectively. How much does Jamal get?`,
      answer: b * each, unit: '£',
      steps: [`There are ${a} + ${b} = ${a + b} parts.`, `Each part is £${total} ÷ ${a + b} = £${each}.`, `Jamal gets ${b} parts, so he gets ${b} × £${each} = £${b * each}.`],
    }
  }),
  family(3, 'substitution', 'Substitution', 'substitution', pick => {
    const a = pick(2, 7), b = pick(2, 9), factor = pick(2, 5), square = a * a
    return {
      prompt: `Work out the value when a = −${a} and b = ${b}.`,
      formula: `a² − ${factor}b`, answer: square - factor * b,
      steps: [`Substitute with brackets. (−${a})² − ${factor} × ${b}.`, `Squaring gives ${square}. Now ${square} − ${factor * b} = ${signed(square - factor * b)}.`],
    }
  }),
  family(3, 'brackets', 'Solving equations', 'solving-equations', pick => {
    const a = pick(2, 8), shift = pick(2, 9), x = pick(3, 14)
    return {
      prompt: 'Find x.', formula: `${a}(x + ${shift}) = ${a * (x + shift)}`, answer: x,
      steps: [`Divide both sides by ${a} to get x + ${shift} = ${x + shift}.`, `Subtract ${shift} from both sides. x = ${x}.`],
    }
  }),
  family(3, 'quiz-mean', 'Finding a missing score', 'averages', pick => {
    const mean = pick(11, 25), a = mean - pick(1, 7), b = mean + pick(2, 6), c = 3 * mean - a - b
    return {
      prompt: `Three quiz scores have a mean of ${mean}. Two scores are ${a} and ${b}. What is the third score?`,
      answer: c,
      steps: [`The three scores add to 3 × ${mean} = ${3 * mean}.`, `Take away the known scores. ${3 * mean} − ${a} − ${b} = ${c}.`],
    }
  }),
  family(3, 'unlike', 'Adding fractions', 'fractions', pick => {
    const [a, b] = [[2, 5], [3, 4], [3, 5], [3, 7], [4, 5], [4, 7], [5, 6]][pick(0, 6)]
    const n = pick(1, a - 1), m = pick(1, b - 1)
    const sum = n * b + m * a, answer = fraction(sum, a * b)
    return {
      prompt: 'Work out', formula: `${n}/${a} + ${m}/${b}`,
      instruction: 'Use / for a fraction. An improper fraction is fine.', answer,
      steps: [`Use a common denominator of ${a * b}. The fractions become ${n * b}/${a * b} and ${m * a}/${a * b}.`, `Add the numerators to get ${sum}/${a * b}.`, ...simplify(sum, a * b)],
    }
  }),
  family(3, 'sale-price', 'Percentage change', 'percentage-change', pick => {
    const price = 20 * pick(3, 18), percent = 5 * pick(3, 7), off = price / 20 * (percent / 5)
    return {
      prompt: `A jacket costs £${price}. A sale takes ${percent}% off. What is the sale price?`,
      answer: price - off, unit: '£',
      steps: [`5% is one twentieth, so 5% of £${price} is £${price / 20}.`, `${percent}% is ${percent / 5} lots of 5%, so the saving is £${off}.`, `Subtract the saving. £${price} − £${off} = £${price - off}.`],
    }
  }),
  family(3, 'cut-out', 'Compound area', 'area-of-compound-shapes', pick => {
    const width = pick(9, 15), height = pick(7, 11), cutWidth = pick(3, 6), cutHeight = pick(2, 5)
    const full = width * height, cut = cutWidth * cutHeight
    return {
      prompt: 'Find the shaded area. All lengths are in cm.',
      diagram: { kind: 'corner', width, height, cutWidth, cutHeight }, answer: full - cut, unit: 'cm²',
      steps: [`The full rectangle has area ${width} × ${height} = ${full} cm².`, `The missing corner has area ${cutWidth} × ${cutHeight} = ${cut} cm².`, `Subtract the missing area. ${full} − ${cut} = ${full - cut} cm².`],
    }
  }),
  family(3, 'clubs', 'Two-way tables', 'two-way-tables', pick => {
    const a = pick(6, 17), b = pick(5, 14), c = pick(4, 12), d = pick(7, 15)
    return {
      prompt: 'Each pupil chose one club. How many Year 8 pupils chose art?',
      diagram: { kind: 'table', rows: [
        ['Club', 'Art', 'Chess', 'Total'], ['Year 7', String(a), String(b), String(a + b)],
        ['Year 8', '?', String(c), String(c + d)], ['Total', String(a + d), String(b + c), String(a + b + c + d)],
      ] },
      answer: d, unit: 'pupils',
      steps: [`The Year 8 row has ${c + d} pupils and ${c} chose chess.`, `The rest chose art. ${c + d} − ${c} = ${d} pupils.`],
    }
  }),

  // Grade 4. Link operations across algebra, measures, geometry and statistics.
  family(4, 'both-sides', 'Equations with x on both sides', 'solving-equations', pick => {
    const b = pick(2, 5), a = b + pick(2, 6), x = pick(2, 12), offset = pick(3, 15)
    const rhs = (a - b) * x + offset
    return {
      prompt: 'Find x.', formula: `${a}x + ${offset} = ${b}x + ${rhs}`, answer: x,
      steps: [`Subtract ${b}x from both sides. ${a - b}x + ${offset} = ${rhs}.`, `Subtract ${offset}. This gives ${a - b}x = ${rhs - offset}.`, `Divide by ${a - b} to get x = ${x}.`],
    }
  }),
  family(4, 'ladder', 'Pythagoras’ theorem', 'pythagoras', pick => {
    const [a, b, c] = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]][pick(0, 3)]
    const k = pick(1, c > 17 ? 2 : 3)
    const missing = pick(0, 1) === 0
    const base = b * k, height = a * k, hyp = c * k
    return {
      prompt: 'Find the missing length in this right-angled triangle.',
      diagram: { kind: 'triangle', base: `${base} cm`, height: missing ? '?' : `${height} cm`, hypotenuse: missing ? `${hyp} cm` : '?' },
      answer: missing ? height : hyp, unit: 'cm',
      steps: [
        'The square of the hypotenuse equals the sum of the squares of the other sides.',
        missing ? `The missing side squared is ${hyp}² − ${base}² = ${height * height}.` : `The hypotenuse squared is ${base}² + ${height}² = ${hyp * hyp}.`,
        `Take the positive square root to get ${missing ? height : hyp} cm.`,
      ],
    }
  }),
  family(4, 'cycling', 'Average speed', 'speed-and-density', pick => {
    const quarters = [5, 6, 7, 9, 10, 11][pick(0, 5)], speed = 4 * pick(3, 8)
    const hours = Math.floor(quarters / 4), minutes = quarters % 4 * 15, distance = speed * quarters / 4
    return {
      prompt: `A cyclist travels ${distance} km in ${hours} h ${minutes} min. Find the average speed in km/h.`,
      answer: speed, unit: 'km/h',
      steps: [`Convert minutes to hours. The total time is ${hours} + ${minutes}/60 = ${quarters / 4} hours.`, `Divide distance by time. ${distance} ÷ ${quarters / 4} = ${speed} km/h.`],
    }
  }),
  family(4, 'linear-pattern', 'Linear sequences', 'sequences-nth-term', pick => {
    const step = pick(3, 12), shift = pick(1, 9) * (pick(0, 1) ? 1 : -1)
    const offset = shift < 0 ? '− ' + -shift : '+ ' + shift
    return {
      prompt: 'Find the nth term of this arithmetic sequence.', formula: [1, 2, 3, 4].map(n => signed(step * n + shift)).join(', ') + ', …',
      answer: `${step}n ${offset}`, variable: 'n',
      steps: [`The common difference is ${step}, so start with ${step}n.`, `When n = 1 this gives ${step}. To reach ${signed(step + shift)}, ${shift < 0 ? 'subtract' : 'add'} ${Math.abs(shift)}.`, `The nth term is ${step}n ${offset}.`],
    }
  }),
  family(4, 'bus-times', 'Lowest common multiple', 'prime-factors-hcf-and-lcm', pick => {
    const [a, b] = [[2, 3], [3, 4], [3, 5], [4, 5]][pick(0, 3)]
    const k = pick(2, 7), lcm = a * b * k
    return {
      prompt: `One bus runs every ${a * k} minutes and another every ${b * k} minutes. Both leave now. In how many minutes will they next leave together?`,
      answer: lcm, unit: 'min',
      steps: [`Find the least common multiple of ${a * k} and ${b * k}.`, `The times have highest common factor ${k}. Divide their product by that factor.`, `${a * k} × ${b * k} ÷ ${k} = ${lcm} minutes.`],
    }
  }),
  family(4, 'integer-bound', 'Inequalities', 'inequalities', pick => {
    const a = pick(2, 8), b = pick(3, 17), limit = pick(4, 14)
    return {
      prompt: 'Find the largest integer x that satisfies', formula: `${a}x − ${b} < ${signed(a * limit - b)}`, answer: limit - 1,
      steps: [`Add ${b} to both sides. ${a}x < ${a * limit}.`, `Divide by ${a} to get x < ${limit}.`, `The inequality is strict, so the greatest possible integer is ${limit - 1}.`],
    }
  }),
  family(4, 'tent', 'Volume of a prism', 'volume-of-a-prism', pick => {
    const base = pick(2, 6), height = pick(2, 4), length = pick(4, 9), area = base * height / 2
    return {
      prompt: `A tent is a triangular prism ${length} m long. Each triangular end has base ${base} m and perpendicular height ${height} m. Find its volume.`,
      answer: area * length, unit: 'm³',
      steps: [`The triangular end has area ½ × ${base} × ${height} = ${area} m².`, `Multiply by the tent length. ${area} × ${length} = ${area * length} m³.`],
    }
  }),
  family(4, 'weighted', 'Mean from a frequency table', 'averages-from-frequency-tables', pick => {
    const a = pick(1, 4), b = pick(5, 8), c = pick(9, 12)
    const f = pick(1, 4), g = pick(2, 5), h = 10 - f - g
    const sum = a * f + b * g + c * h
    return {
      prompt: 'Find the mean score from this frequency table.',
      diagram: { kind: 'table', rows: [['Score', String(a), String(b), String(c)], ['Frequency', String(f), String(g), String(h)]] },
      answer: sum / 10,
      steps: [`Multiply scores by frequencies. ${a} × ${f} + ${b} × ${g} + ${c} × ${h} = ${sum}.`, `There are ${f} + ${g} + ${h} = 10 scores. The mean is ${sum} ÷ 10 = ${sum / 10}.`],
    }
  }),
]
