import { random, fraction, type PickInt } from '../core.ts'
import { families } from '../gauntlet/questions.ts'
import type { DiagramData } from '../gauntlet/types.ts'
import { mark } from '../gauntlet/mark.ts'

export type Card = {
  prompt: string
  answer: string
  reason: string
  formula?: string
  unit?: string
  note?: string
  options?: string[]
  feedback?: Record<string, string>
  diagram?: DiagramData
  scatter?: { x: string; y: string }
  graph?: { rise: number; run: number; flat: boolean }
  accept?: (value: string) => 'invalid' | 'correct' | 'wrong'
}
export type Item = {
  id: string
  code: string
  difficulty: number
  kind: string
  make: (seed: number) => Card
}
export function scramble<T>(items: T[], pick: PickInt) {
  const out = items.slice()
  for (let i = out.length - 1; i > 0; i--) {
    const j = pick(0, i)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
export function check(card: Card, raw: string) {
  const input = raw.trim()
  if (!input) return 'invalid'
  if (card.accept) return card.accept(input)
  if (card.options)
    return card.options.includes(input) ? (input === card.answer ? 'correct' : 'wrong') : 'invalid'
  return mark({ answer: card.answer, family: '' }, input)
}

// Short, independently tested generators shared with the daily game. No daily
// schedule, grade labels, lives or game state enter the revision feed.
const links: Record<string, string> = {
  'g1-clock': '1.3',
  'g1-ribbon': '1.4',
  'g1-shaded': '1.5',
  'g1-rounding': '1.7',
  'g1-operations': '1.10',
  'g1-bike-icons': '1.13',
  'g2-percent': '3.7',
  'g2-freezer': '1.8',
  'g2-fraction-part': '2.4',
  'g2-straight': '2.10',
  'g2-floor': '2.11',
  'g2-marbles': '2.12',
  'g2-book-bars': '2.15',
  'g2-one-step': '2.9',
  'g3-prize': '3.5',
  'g3-substitution': '3.13',
  'g3-brackets': '3.14',
  'g3-quiz-mean': '2.14',
  'g3-unlike': '3.2',
  'g3-sale-price': '3.8',
  'g3-cut-out': '3.18',
  'g3-clubs': '3.20',
  'g4-both-sides': '3.14',
  'g4-ladder': '4.9',
  'g4-linear-pattern': '4.7',
  'g4-bus-times': '4.3',
  'g4-integer-bound': '4.5',
  'g4-tent': '4.13',
  'g5-sale': '5.3',
  'g5-eliminate': '5.11',
  'g5-trig': '5.20',
  'g5-slope': '5.14',
  'g5-sector': '5.17',
  'g6-dimensions': '5.8',
  'g6-powers': '6.2',
  'g6-enlarge': '6.9',
  'g7-given': '7.17',
  'g7-inverse': '7.3',
  'g8-minimum': '8.4',
}
const shared: Item[] = families
  .filter((f) => links[f.id])
  .map((f) => ({
    id: f.id,
    code: links[f.id],
    difficulty: f.grade,
    kind: 'Short answer',
    make(seed) {
      const q = f.generate(seed)
      return {
        prompt: q.prompt,
        formula: q.formula,
        unit: q.unit,
        diagram: q.diagram,
        answer: q.answer,
        reason: q.steps.join(' '),
        note: q.instruction,
        accept: (v) => mark(q, v),
      }
    },
  }))

function item(
  id: string,
  code: string,
  difficulty: number,
  kind: string,
  build: (p: PickInt) => Card,
): Item {
  return {
    id,
    code,
    difficulty,
    kind,
    make(seed) {
      const p = random(seed),
        card = build(p)
      if (card.options) card.options = scramble(card.options, p)
      return card
    },
  }
}
function choice(
  prompt: string,
  right: string,
  wrong: string[],
  reason: string,
  formula?: string,
  feedback?: Record<string, string>,
): Card {
  return { prompt, answer: right, options: [right, ...wrong], reason, formula, feedback }
}
const method = 'Choose the method',
  error = 'Spot the mistake',
  step = 'Complete the step',
  read = 'Read the graph'
export const bank: Item[] = [
  item('journey', '4.4', 3, read, (p) => {
    const rise = p(2, 5),
      run = p(1, 3)
    return {
      ...choice(
        'A train stops at a station. How long is it stationary?',
        run + ' min',
        [run + 2 + ' min', run + 5 + ' min', '0 min'],
        'Distance stays the same from minute 2 to minute ' +
          (2 + run) +
          '. Subtract the two times to get ' +
          run +
          ' min.',
        undefined,
        {
          [run + 2 + ' min']:
            'That’s when the train sets off again. Measure the width of the flat section.',
        },
      ),
      graph: { rise, run, flat: true },
    }
  }),
  ...shared,
  item('slope', '5.14', 4, read, (p) => {
    const rise = p(3, 6),
      run = p(1, 2)
    return {
      ...choice(
        'What is the gradient of the line?',
        fraction(rise, run),
        [fraction(run, rise), '−' + fraction(rise, run), '1'],
        'The line goes up ' +
          rise +
          ' units for every ' +
          run +
          ' across. Gradient is rise divided by run.',
        undefined,
        { [fraction(run, rise)]: 'You may have divided the horizontal change by the vertical change.' },
      ),
      graph: { rise, run, flat: false },
    }
  }),
  item('discount', '3.8', 3, method, (p) => {
    const n = p(2, 7) * 10,
      m = p(3, 9) * 10 + 5
    return choice(
      'A £' + m + ' bag is reduced by ' + n + '%. Which calculation gives the new price?',
      m + ' × ' + (100 - n) / 100,
      [m + ' × ' + (100 + n) / 100, m + ' ÷ ' + (100 - n) / 100, m + ' − ' + n],
      'You pay ' + (100 - n) + '% of the price. Multiply by ' + (100 - n) / 100 + '.',
      undefined,
      { [m + ' − ' + n]: 'A percentage is a share of the price, not a number of pounds.' },
    )
  }),
  item('reverse', '5.3', 5, error, (p) => {
    const n = p(1, 4) * 10,
      m = p(3, 9) * (10 + n / 10)
    return choice(
      'After a ' +
        n +
        '% rise the price is £' +
        m +
        '. Sam takes ' +
        n +
        '% off £' +
        m +
        ' to undo it. What should Sam do instead?',
      'Divide by ' + (100 + n) / 100,
      ['Multiply by ' + (100 + n) / 100, 'Divide by ' + (100 - n) / 100, 'Subtract £' + n],
      'The increase was based on the original price. £' +
        m +
        ' represents ' +
        (100 + n) +
        '% of that price. Undo the multiplier by dividing.',
    )
  }),
  item('equation', '4.6', 4, method, (p) => {
    const n = p(3, 8),
      fee = p(2, 5),
      total = n * p(5, 11) + fee
    return choice(
      n +
        ' tickets at £x each and a single £' +
        fee +
        ' fee cost £' +
        total +
        '. Which equation models this?',
      n + 'x + ' + fee + ' = ' + total,
      [
        n + '(x + ' + fee + ') = ' + total,
        n + 'x − ' + fee + ' = ' + total,
        'x + ' + fee + ' = ' + total,
      ],
      'Multiply the ticket price by ' + n + '. Add the fee just once.',
      undefined,
      { [n + '(x + ' + fee + ') = ' + total]: 'Brackets charge the fee on every ticket.' },
    )
  }),
  item('expand', '4.8', 4, error, (p) => {
    const a = p(2, 9),
      b = p(2, 8)
    return choice(
      'A student writes this expansion. Which term should replace −' + b + '?',
      '−' + a * b,
      ['+' + a * b, '−' + (a * b + b), '+' + b],
      'Multiply both terms in the bracket by ' + a + '. The constant is ' + a + ' × (−' + b + ').',
      a + '(x − ' + b + ') = ' + a + 'x − ' + b,
    )
  }),
  item('equal', '3.14', 3, step, (p) => {
    const a = p(2, 8),
      b = p(2, 9),
      v = p(2, 8)
    return choice(
      'Which step removes the constant on the left while keeping the equation balanced?',
      'Subtract ' + b + ' on both sides',
      [
        'Add ' + b + ' on both sides',
        'Subtract ' + b + ' on the left only',
        'Divide both sides by ' + b,
      ],
      'Use the inverse of adding ' + b + '. Apply it to both sides to keep them equal.',
      a + 'x + ' + b + ' = ' + (a * v + b),
    )
  }),
  item('midpoint', '5.13', 4, step, (p) => {
    const x = p(2, 7),
      m = p(1, 5)
    return {
      prompt: 'M is halfway between A and B. Find the missing x-coordinate.',
      formula: 'A(−' + x + ', 1)   M(' + m + ', 3)   B(?, 5)',
      answer: String(2 * m + x),
      reason:
        'The two x-coordinates average ' +
        m +
        ', so they must total ' +
        2 * m +
        '. Add ' +
        x +
        ' to find the missing one.',
    }
  }),
  item('ratio', '3.5', 3, error, (p) => {
    const n = p(3, 9),
      m = p(3, 8)
    return choice(
      'To split £' +
        (n + 2) * m +
        ' in the ratio 2 : ' +
        n +
        ', Ali divides the total by ' +
        n +
        '. What should the divisor be for one part?',
      String(n + 2),
      [String(n - 2), String(n * 2), String(n)],
      'Add both shares. There are ' + (n + 2) + ' equal parts altogether.',
    )
  }),
  item('per-cent', '3.7', 2, method, (p) => {
    const n = p(2, 8) * 10
    return choice(
      'Which decimal means ' + n + '%?',
      String(n / 100),
      [String(n / 10), String(n / 1000), String(1 + n / 100)],
      'Per cent means out of 100. Divide ' + n + ' by 100.',
    )
  }),
  item('proportion', '5.2', 5, method, (p) => {
    const a = p(2, 6)
    return choice(
      'y is inversely proportional to x. If x is multiplied by ' + a + ', how does y change?',
      'Divide by ' + a,
      ['Multiply by ' + a, 'Subtract ' + a, 'No change'],
      'The product xy stays constant. The factors must cancel.',
    )
  }),
  item('polygon', '4.11', 4, step, (p) => {
    const n = [5, 6, 8, 9, 10, 12, 15, 18, 20][p(0, 8)]
    return {
      prompt:
        'One exterior angle of a regular polygon is ' + 360 / n + '°. How many sides does it have?',
      answer: String(n),
      reason: 'One complete turn is 360°. Divide 360 by ' + 360 / n + ' to count the equal turns.',
    }
  }),
  item('boundary', '3.1', 4, error, (p) => {
    const n = p(12, 89)
    return choice(
      'A length rounds to ' +
        n +
        ' cm to the nearest cm. Which length is just outside its error interval?',
      n + 0.5 + ' cm',
      [n - 0.5 + ' cm', n + 0.49 + ' cm', n - 0.4 + ' cm'],
      'The lower limit is included. The upper limit, ' +
        (n + 0.5) +
        ' cm, rounds up to ' +
        (n + 1) +
        ' cm.',
    )
  }),
  item('chance', '2.12', 2, step, (p) => {
    const n = p(1, 9)
    return {
      prompt: 'The chance of rain tomorrow is ' + n / 10 + '. What is the probability it stays dry?',
      answer: String((10 - n) / 10),
      reason:
        'These events cover every outcome, so their probabilities add to 1. Subtract ' +
        n / 10 +
        ' from 1.',
    }
  }),
  item('sample', '4.20', 4, 'Interpret a claim', (p) => {
    const [x, y] = p(0, 1)
      ? ['time spent revising', 'test score']
      : ['hours of sunshine', 'ice cream sales']
    const card = choice(
      'A scatter graph of ' +
        x +
        ' against ' +
        y +
        ' shows positive correlation. Which conclusion is justified?',
      'The values tend to rise together',
      [
        'One definitely causes the other',
        'The points lie on a line',
        'The values are directly proportional',
      ],
      'Correlation describes a tendency. It cannot establish cause or a constant ratio.',
    )
    return { ...card, scatter: { x, y } }
  }),
  item('median', '2.14', 3, error, (p) => {
    const a = p(3, 18)
    return choice(
      'A student picks the middle entry without ordering the list. What is the actual median?',
      String(a + 2),
      [String(a + 6), String(a), String(a + 4)],
      'Put the values in ascending order. The third of five is ' + (a + 2) + '.',
      [a + 1, a + 4, a + 6, a, a + 2].join(', '),
    )
  }),
  item('frequency', '4.18', 5, method, (p) => {
    const n = p(10, 18)
    return choice(
      'A grouped table has ' +
        n +
        ' ≤ t < ' +
        (n + 6) +
        ' with frequency 4. Which value goes in the midpoint × frequency column?',
      String(4 * (n + 3)),
      [String(n + 3), String(4 * n), String(4 * (n + 6))],
      'Use the midpoint ' + (n + 3) + ' as the estimate for each of the four observations.',
    )
  }),
  item('tree', '5.22', 5, step, (p) => {
    const r = p(3, 7),
      b = p(3, 8)
    return choice(
      'A bag contains ' +
        r +
        ' red and ' +
        b +
        ' blue counters. A red one is taken out and kept. What is the chance of red next?',
      r - 1 + '/' + (r + b - 1),
      [r + '/' + (r + b), r - 1 + '/' + (r + b), r + '/' + (r + b - 1)],
      'There is one fewer red and one fewer counter in total. Both numbers change.',
    )
  }),
  item('line', '5.15', 5, step, (p) => {
    const a = p(2, 6),
      c = p(2, 8)
    return {
      prompt:
        'A line has gradient ' +
        a +
        ' and passes through (2, ' +
        (2 * a + c) +
        '). Find the missing constant.',
      formula: 'y = ' + a + 'x + ?',
      answer: String(c),
      reason:
        'Substitute the point. Subtract ' + 2 * a + ' from ' + (2 * a + c) + ' to find the intercept.',
    }
  }),
  item('quad', '5.8', 5, step, (p) => {
    const a = p(2, 6),
      b = p(7, 11)
    return choice(
      'Which pair gives both solutions?',
      a + ' and −' + b,
      ['−' + a + ' and ' + b, a + ' and ' + b, '−' + a + ' and −' + b],
      'A product is zero when either factor is zero. Solve each bracket separately.',
      '(x − ' + a + ')(x + ' + b + ') = 0',
    )
  }),
  item('index', '4.2', 4, error, (p) => {
    const a = p(3, 8),
      b = p(2, 5)
    return {
      prompt: 'The indices were multiplied by mistake. What should the exponent be?',
      formula: 'x^' + a + ' × x^' + b + ' = x^?',
      answer: String(a + b),
      reason: 'Multiplying powers of the same base combines the factors. Add ' + a + ' and ' + b + '.',
    }
  }),
  item('increase', '6.4', 6, error, (p) => {
    const n = p(1, 4) * 10
    return choice(
      'A price rises by ' + n + '% and then falls by ' + n + '%. What is the overall effect?',
      (n * n) / 100 + '% decrease',
      ['No change', (n * n) / 100 + '% increase', 2 * n + '% decrease'],
      'Try £100. The fall applies to £' +
        (100 + n) +
        ', leaving £' +
        (100 - (n * n) / 100) +
        '. The percentages have different bases.',
    )
  }),
  item('similar', '6.8', 6, step, (p) => {
    const n = p(2, 6)
    return choice(
      'A solid is enlarged. Its surface area is multiplied by ' +
        n * n +
        '. What multiplies its volume?',
      String(n ** 3),
      [String(n * n), String(n), String(n ** 6)],
      'The length multiplier is √' + n * n + ' = ' + n + '. Cube it for volume.',
    )
  }),
  item('histogram', '7.16', 6, step, (p) => {
    const n = p(2, 8),
      a = p(3, 9)
    return {
      prompt:
        'A histogram bar spans ' +
        a +
        ' ≤ t < ' +
        (a + n) +
        ' and has frequency density ' +
        (n + 1) +
        '. Find the frequency.',
      answer: String(n * (n + 1)),
      reason:
        'The area represents frequency. Multiply the width ' + n + ' by the density ' + (n + 1) + '.',
    }
  }),
  item('perpendicular', '6.6', 6, step, (p) => {
    const n = p(2, 9)
    return choice(
      'Which gradient is perpendicular to this line?',
      '−1/' + n,
      ['1/' + n, '−' + n, String(n)],
      'The gradients multiply to −1. Take the negative reciprocal of ' + n + '.',
      'y = ' + n + 'x − ' + p(1, 9),
    )
  }),
  item('factor', '7.6', 7, error, (p) => {
    const n = p(2, 9)
    return choice(
      'A student cancels x in this fraction. Which simplification is valid for x ≠ ' + n + '?',
      'x + ' + n,
      ['x − ' + n, 'x', 'x + ' + n * n],
      'Factor the numerator as (x − ' +
        n +
        ')(x + ' +
        n +
        '). Cancel the common factor, not individual terms.',
      '(x² − ' + n * n + ')/(x − ' + n + ')',
    )
  }),
  item('inverse', '7.9', 7, method, (p) => {
    const n = p(2, 6),
      m = p(2, 9)
    return choice(
      'Which expression gives the inverse function?',
      '(x + ' + m + ')/' + n,
      ['x/' + n + ' + ' + m, '(x − ' + m + ')/' + n, n + 'x + ' + m],
      'Undo subtraction first by adding ' + m + '. Then divide the whole result by ' + n + '.',
      'f(x) = ' + n + 'x − ' + m,
    )
  }),
  item('surd', '7.1', 6, step, (p) => {
    const n = p(2, 8),
      s = [2, 3, 5, 7][p(0, 3)]
    return {
      prompt: 'Find the positive integer k.',
      formula: '√' + s * n * n + ' = k√' + s,
      answer: String(n),
      reason:
        'Split the number into ' +
        n * n +
        ' × ' +
        s +
        '. The square root of ' +
        n * n +
        ' is ' +
        n +
        '.',
    }
  }),
  item('bounds', '7.2', 7, method, (p) => {
    const n = p(12, 25),
      m = p(3, 10)
    return choice(
      'A car travels ' +
        n +
        ' km in ' +
        m +
        ' minutes, both rounded to the nearest whole unit. Which calculation gives the upper bound for speed in km/min?',
      n + 0.5 + ' ÷ ' + (m - 0.5),
      [n + 0.5 + ' ÷ ' + (m + 0.5), n - 0.5 + ' ÷ ' + (m - 0.5), n - 0.5 + ' ÷ ' + (m + 0.5)],
      'Make the numerator as large as possible and the positive denominator as small as possible.',
    )
  }),
  item('circle', '6.10', 6, step, (p) => {
    const n = p(3, 8) * 10
    return {
      prompt:
        'A tangent makes an acute angle of ' +
        n +
        '° with a chord. Find the angle in the alternate segment.',
      unit: '°',
      answer: String(n),
      reason:
        'The alternate segment theorem makes the angle at the circumference equal to the angle between the tangent and chord.',
    }
  }),
  item('complete', '8.4', 7, step, (p) => {
    const n = p(2, 7),
      m = p(1, 7)
    return {
      prompt: 'Complete the square. What constant replaces the box?',
      formula: 'x² + ' + 2 * n + 'x + ' + m + ' = (x + ' + n + ')² + □',
      answer: String(m - n * n),
      reason:
        'The square contributes ' +
        n * n +
        '. Subtract that from ' +
        m +
        ' to get the remaining constant.',
    }
  }),
  item('speed', '8.7', 7, method, (p) => {
    const n = p(2, 7),
      s = p(4, 9)
    return choice(
      'Velocity increases uniformly from ' +
        s +
        ' to ' +
        (s + n) +
        ' m/s in ' +
        n +
        ' s. Which expression gives the distance in metres?',
      n + ' × (' + s + ' + ' + (s + n) + ') ÷ 2',
      [n + ' × ' + (s + n), n + ' × ' + n + ' ÷ 2', n + ' ÷ ' + n],
      'Use the area under the velocity–time graph. Multiply time by the mean of the endpoint speeds.',
    )
  }),
  item('shift', '8.2', 8, step, (p) => {
    const n = p(2, 9),
      m = p(2, 5)
    return {
      prompt:
        'The graph of y = f(x) has its only minimum at x = ' +
        n +
        '. At what x does the new graph have its minimum?',
      formula: 'y = f(2x + ' + m + ')',
      answer: (n < m ? '-' : '') + fraction(Math.abs(n - m), 2),
      reason: 'The input to f must still be ' + n + '. Solve 2x + ' + m + ' = ' + n + '.',
    }
  }),
  item('second', '8.5', 7, step, (p) => {
    const n = p(2, 8),
      b = p(1, 7)
    return {
      prompt: 'The second differences of a quadratic sequence are all ' + 2 * n + '. Find a.',
      formula: 'Term n = an² + ' + b + 'n − 1',
      answer: String(n),
      reason: 'The constant second difference is twice the coefficient of n². Halve ' + 2 * n + '.',
    }
  }),
  item('touch', '8.1', 9, method, (p) => {
    const n = p(2, 8)
    return choice(
      'The line touches the parabola once. After substitution, which condition must hold?',
      'm² − ' + 4 * n + ' = 0',
      ['m² + ' + 4 * n + ' = 0', 'm − ' + 4 * n + ' = 0', 'm² − ' + n + ' = 0'],
      'Rearrange to x² − mx + ' + n + ' = 0. A repeated root requires b² − 4ac = 0.',
      'y = mx,  y = x² + ' + n,
    )
  }),
  item('vectors', '8.10', 8, step, (p) => {
    const a = p(2, 6),
      b = p(1, 4)
    return {
      prompt:
        'OA = a and OB = b are vectors. P divides AB internally in the ratio AP : PB = ' +
        a +
        ' : ' +
        b +
        '. What is the coefficient of a in OP?',
      answer: fraction(b, a + b),
      reason:
        'Start at A and add ' +
        a +
        '/' +
        (a + b) +
        ' of (b − a). The coefficient of a is 1 − ' +
        a +
        '/' +
        (a + b) +
        '.',
    }
  }),
  item('probability-eq', '8.11', 8, method, (p) => {
    const n = p(3, 8)
    return choice(
      'A bag has n red balls and ' +
        n +
        ' white, with n ≥ 2. Two are drawn without replacement. Which expression gives the probability of two reds?',
      'n/(n+' + n + ') × (n−1)/(n+' + (n - 1) + ')',
      [
        'n/(n+' + n + ') × n/(n+' + n + ')',
        'n/(n+' + n + ') × n/(n+' + (n - 1) + ')',
        'n/(n+' + n + ') × (n−1)/(n+' + n + ')',
      ],
      'Multiply the two red probabilities. The numerator and denominator both fall by one after the first draw.',
    )
  }),
  item('tangent', '8.9', 8, step, (p) => {
    const n = p(2, 8),
      k = p(1, 4)
    return {
      prompt:
        'A circle centred at the origin passes through (' +
        n * k +
        ', ' +
        k +
        '). Find the gradient of its tangent there.',
      answer: String(-n),
      reason:
        'The radius has gradient 1/' +
        n +
        '. Its perpendicular tangent has the negative reciprocal gradient.',
    }
  }),
  item('coordinates', '1.12', 2, step, (p) => {
    const a = p(2, 9),
      b = p(1, 7)
    return {
      prompt:
        'A point is ' +
        a +
        ' units left and ' +
        b +
        ' units up from the origin. What is its x-coordinate?',
      answer: '-' + a,
      reason: 'The x-coordinate gives horizontal movement. Moving left gives a negative value.',
    }
  }),
  item('estimate', '3.3', 3, method, (p) => {
    const a = p(3, 8),
      b = p(3, 9)
    return choice(
      'Estimate by rounding each number to one significant figure.',
      a + ' × ' + 10 * b,
      [a + ' × ' + (10 * b + 1), a - 1 + ' × ' + 10 * b, a + ' × ' + b],
      'Round each number separately. Keep the place value of the tens digit.',
      a - 0.1 + ' × ' + (10 * b + 1),
    )
  }),
  item('linear', '2.7', 2, method, (p) => {
    const a = p(3, 9),
      b = p(1, 2)
    return choice(
      'There are ' +
        a +
        ' full boxes of x pens and ' +
        b +
        ' loose ' +
        (b === 1 ? 'pen' : 'pens') +
        '. Which expression counts all the pens?',
      a + 'x + ' + b,
      [a + '(x + ' + b + ')', a + b + 'x', 'x + ' + (a + b)],
      'Multiply x by the number of full boxes. Add the loose pens once.',
    )
  }),
  item('standard', '5.4', 5, error, (p) => {
    const a = p(2, 8),
      n = p(2, 6)
    return {
      prompt: 'Correct the standard form. Which exponent goes in the box?',
      formula: 10 * a + ' × 10^' + n + ' = ' + a + ' × 10^?',
      answer: String(n + 1),
      reason:
        'The coefficient must be at least 1 but less than 10. Divide it by 10 and increase the exponent by one.',
    }
  }),
  item('scale', '3.11', 3, step, (p) => {
    const a = p(2, 9),
      b = p(2, 9)
    return {
      prompt:
        'On a map, 1 cm represents ' +
        a +
        ' km. Two towns are ' +
        a * b +
        ' km apart. Find their map distance.',
      answer: String(b),
      unit: 'cm',
      reason: 'Divide the actual distance by the distance represented by each centimetre.',
    }
  }),
  item('inequality', '4.5', 5, error, (p) => {
    const a = p(2, 9),
      b = p(2, 8)
    return choice(
      'Sam divides both sides by a negative number. Which result is correct?',
      'x < −' + b,
      ['x > −' + b, 'x < ' + b, 'x > ' + b],
      'Dividing by a negative number reverses the inequality. Divide both sides by −' + a + '.',
      '−' + a + 'x > ' + a * b,
    )
  }),
  item('difference', '5.7', 5, method, (p) => {
    const a = p(2, 11)
    return choice(
      'Which factorisation is an identity?',
      '(x − ' + a + ')(x + ' + a + ')',
      ['(x − ' + a + ')²', '(x + ' + a + ')²', '(x − ' + a * a + ')(x + ' + a * a + ')'],
      'The constant is a square. Use opposite signs so that the two linear terms cancel.',
      'x² − ' + a * a,
    )
  }),
  item('venn', '5.23', 5, step, (p) => {
    const a = p(5, 12),
      b = p(6, 14),
      c = p(1, 4)
    return {
      prompt:
        a +
        ' students play chess, ' +
        b +
        ' play tennis and ' +
        c +
        (c === 1 ? ' plays' : ' play') +
        ' both. How many play at least one?',
      answer: String(a + b - c),
      reason: 'Subtract the overlap once. Anyone who plays both is counted in each total.',
    }
  }),
  item('boxplot', '6.12', 6, step, (p) => {
    const a = p(3, 10),
      b = p(3, 8),
      c = p(2, 6)
    return {
      prompt:
        'A box plot has lower quartile ' +
        a +
        ', median ' +
        (a + b) +
        ' and upper quartile ' +
        (a + b + c) +
        '. Find the interquartile range.',
      answer: String(b + c),
      reason:
        'Subtract the lower quartile from the upper quartile. The median is not an endpoint of the box.',
    }
  }),
  item('quadratic', '7.4', 7, step, (p) => {
    const a = p(2, 5),
      b = p(2, 6)
    return {
      prompt: 'The equation has a repeated root. Find k.',
      formula: 'x² + ' + 2 * a * b + 'x + k = 0',
      answer: String((a * b) ** 2),
      reason: 'It must be a perfect square. Halve the coefficient of x, then square ' + a * b + '.',
    }
  }),
  item('functions', '7.9', 7, step, (p) => {
    const a = p(2, 5),
      b = p(2, 6),
      n = p(1, 5)
    return {
      prompt: 'Find f(g(' + n + ')).',
      formula: 'f(x) = ' + a + 'x,  g(x) = x + ' + b,
      answer: String(a * (n + b)),
      reason: 'Apply the inside function g first. Then multiply ' + (n + b) + ' by ' + a + '.',
    }
  }),
  item('triangle-area', '7.11', 7, step, (p) => {
    const a = p(2, 7),
      b = p(3, 9)
    return {
      prompt:
        'Two sides of a triangle are ' +
        2 * a +
        ' cm and ' +
        2 * b +
        ' cm. The included angle is 30°. Find the area.',
      unit: 'cm²',
      answer: String(a * b),
      reason: 'Use ½ab sin C. Since sin 30° = ½, divide the product of the two lengths by four.',
    }
  }),
]
