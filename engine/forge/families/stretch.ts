import { fraction, gcd } from '../../core.ts'
import { cash, family } from './tools.ts'

export const stretch = [
  family('rectangle', 'Quadratic area', 'Stretch', pick => {
    const gap = pick(1, 12)
    const width = pick(2, 14)
    const length = width + gap
    const area = width * length
    return {
      title: 'Grow your own',
      story: `A rectangular vegetable plot is ${gap} m longer than it is wide. Its area is ${area} m². How wide is it?`,
      unknown: 'The shorter side in metres',
      distractors: ['The longer side in metres', 'The distance around the plot'],
      equation: `x(x+${gap})=${area}`, answer: width, unit: 'm',
      interpretation: `The plot is ${width} m wide and ${length} m long, giving ${area} m².`,
      hints: [
        'Use x for the width. The length is greater by a fixed amount.',
        'Area is length multiplied by width. Both lengths depend on x.',
        `Multiply x by the whole bracket (x + ${gap}). What does this product represent?`,
      ],
      steps: [
        `Multiplying the two sides gives x² + ${gap === 1 ? '' : gap}x. Subtract the area from both sides.`,
        `Look for two factors of ${area} that differ by ${gap}. They are ${width} and ${length}.`,
        `Factorise to get (x − ${width})(x + ${length}) = 0. The roots are ${width} and −${length}. A width must be positive.`,
      ],
      picture: { kind: 'rectangle', width: `(x + ${gap}) m`, height: 'x m' },
      mistakes: [{ equation: `x^2+${gap}=${area}`, feedback: 'The extra strip runs the full width of the plot. How much area does it add?' }],
    }
  }),

  family('path', 'A path around a pool', 'Stretch', pick => {
    const width = 2 * pick(3, 10)
    const length = width + 2 * pick(2, 8)
    const path = pick(1, 5)
    const pool = width * length
    const area = (width + 2 * path) * (length + 2 * path) - pool
    const half = (width + length) / 2
    return {
      title: 'Poolside paving',
      story: `A rectangular pool measures ${width} m by ${length} m. A path of uniform width runs around all four sides outside the pool. The path alone covers ${area} m². How wide is the path?`,
      unknown: 'The width of the path in metres',
      distractors: ['The full width including both strips of paving', 'The width of the pool in metres'],
      equation: `(${width}+2x)(${length}+2x)-${pool}=${area}`, answer: path, unit: 'm',
      interpretation: `The path is ${path} m wide, giving outside dimensions of ${width + 2 * path} m by ${length + 2 * path} m.`,
      hints: [
        'Use x for the path width on one side. It also appears on the opposite side.',
        'Think of one large rectangle with the original pool cut out.',
        `The outer dimensions are ${width} + 2x and ${length} + 2x. Take away the pool area from their product.`,
      ],
      steps: [
        `The outer area is (${width} + 2x)(${length} + 2x). Remove the pool’s ${pool} m² to leave the path.`,
        `Expanding gives 4x² + ${4 * half}x = ${area}. Divide by 4 and rearrange to get x² + ${half}x − ${area / 4} = 0.`,
        `Factorise as (x − ${path})(x + ${path + half}) = 0. Only ${path} is a positive width.`,
      ],
      picture: {
        kind: 'rectangle',
        width: `(${length} + 2x) m`,
        height: `(${width} + 2x) m`,
        inner: { width: `${length} m`, height: `${width} m` },
      },
      mistakes: [
        { equation: `(${width}+x)(${length}+x)-${pool}=${area}`, feedback: 'How many strips of path does a line all the way across the site cross?' },
        { equation: `(${width}+2x)(${length}+2x)=${area}`, feedback: 'The outer rectangle includes the pool. Which area is just the path?' },
      ],
    }
  }),

  family('matches', 'Counting pairs', 'Stretch', pick => {
    const teams = pick(5, 32)
    const games = teams * (teams - 1) / 2
    return {
      title: 'League fixtures',
      story: `Every team in a football league plays every other team exactly once. There are ${games} matches altogether. How many teams are there?`,
      unknown: 'The number of teams',
      distractors: ['The number of matches each team plays', 'The number of teams in one match'],
      equation: `x(x-1)/2=${games}`, answer: teams, unit: 'teams',
      interpretation: `There are ${teams} teams, each playing ${teams - 1} matches.`,
      hints: [
        'Use x for the number of teams. A team never plays itself.',
        'List every team’s games. A game between two clubs appears on both lists.',
        'The lists have x(x − 1) entries. How can you count each match only once?',
      ],
      steps: [
        `Each of the x teams faces x − 1 opponents. This counts every match twice, so x(x − 1) = ${2 * games}.`,
        `Find consecutive factors of ${2 * games}. They are ${teams - 1} and ${teams}.`,
        `The quadratic factorises to (x − ${teams})(x + ${teams - 1}) = 0. Discard the negative root.`,
      ],
      mistakes: [{ equation: `x(x-1)=${games}`, feedback: 'A match between teams A and B appears on both fixture lists. How often have you counted it?' }],
    }
  }),

  family('square', 'Scaling a square', 'Stretch', pick => {
    const factor = pick(2, 6)
    const old = pick(4, 33)
    const increase = old * (factor - 1)
    return {
      title: 'Mosaic makeover',
      story: `An artist increases the side length of a square mosaic by ${increase} cm. Its area is now ${factor * factor} times the original area. How long was the original side?`,
      unknown: 'The original side length in centimetres',
      distractors: ['The new side length in centimetres', 'The original perimeter in centimetres'],
      equation: `(x+${increase})^2=${factor * factor}x^2`, answer: old, unit: 'cm',
      alternatives: [`x+${increase}=${factor}x`],
      interpretation: `The original side was ${old} cm. The new side is ${old * factor} cm.`,
      hints: [
        'Use x for one original side. The original area is x².',
        'Increase the side before you square it. Put brackets around the new length.',
        `The new area is (x + ${increase})². Compare it with the original area multiplied by the area scale factor.`,
      ],
      steps: [
        `The areas are x² and (x + ${increase})². A square with ${factor * factor} times the area has √${factor * factor} = ${factor} times the side length.`,
        `Both side lengths must be positive. Taking positive square roots gives x + ${increase} = ${factor}x.`,
        factor === 2
          ? `Subtract x from both sides, leaving x = ${old}.`
          : `Subtract x from both sides to get ${increase} = ${factor - 1}x. Divide by ${factor - 1} to get x = ${old}.`,
      ],
      mistakes: [
        { equation: `x+${increase}=${factor * factor}x`, feedback: 'That multiplies a length by the area scale factor. What is the formula for a square’s area?' },
        { equation: `x^2+${increase}^2=${factor * factor}x^2`, feedback: 'Squaring a sum also produces a middle term. Check the two rectangular strips in the larger square.' },
      ],
    }
  }),

  family('cafe', 'Simultaneous prices', 'Stretch', pick => {
    const a = pick(2, 4)
    const b = pick(2, 5)
    const d = 2 * a
    const e = pick(2, 2 * b - 1)
    const toast = 25 * pick(14, 25)
    const drink = 25 * pick(7, 13)
    const c = a * toast + b * drink
    const f = d * toast + e * drink
    const diff = 2 * b - e
    return {
      title: 'Café receipts',
      story: `${a} toasties and ${b} drinks cost ${cash(c)}. At the same prices, ${d} toasties and ${e} drinks cost ${cash(f)}. Find the price of one toastie and one drink separately.`,
      unknown: 'x = price per toastie, y = price per drink',
      distractors: ['x = first bill, y = second bill', 'x = number of toasties, y = number of drinks'],
      equations: [`${a}x+${b}y=${c / 100}`, `${d}x+${e}y=${f / 100}`],
      answers: [toast / 100, drink / 100], unit: '£',
      interpretation: `A toastie costs ${cash(toast)} and a drink costs ${cash(drink)}.`,
      hints: [
        'Count toasties with x and drinks with y. Both prices are in pounds.',
        'Write one equation for each receipt. The unit prices stay the same.',
        `The first order costs ${a}x + ${b}y. Set that equal to its bill, then model the second order.`,
      ],
      steps: [
        `Each receipt gives an equation. Double the first to get ${2 * a}x + ${2 * b}y = ${2 * c / 100}.`,
        diff === 1
          ? `Subtract the second equation. All toasties cancel, leaving one drink, so y = ${drink / 100}.`
          : `Subtract the second equation. Toasties cancel, giving ${diff}y = ${(2 * c - f) / 100}, so y = ${drink / 100}.`,
        `Return to the first order. After the drinks, ${cash(a * toast)} pays for ${a} toasties. Divide by ${a} to get x = ${toast / 100}.`,
      ],
    }
  }),

  family('arena', 'Simultaneous counts', 'Stretch', pick => {
    const a = pick(14, 34)
    const b = pick(5, 12)
    const children = pick(30, 120)
    const adults = children + pick(15, 170)
    const count = adults + children
    const total = a * adults + b * children
    return {
      title: 'Sold out',
      story: `Adult tickets cost £${a} and child tickets cost £${b}. A concert sells ${count} tickets of these two types for £${total}. How many of each type were sold?`,
      unknown: 'x = adult tickets, y = child tickets',
      distractors: ['x = adult price, y = child price', 'x = adult revenue, y = child revenue'],
      equations: [`x+y=${count}`, `${a}x+${b}y=${total}`], answers: [adults, children], unit: 'tickets',
      interpretation: `The concert sold ${adults} adult tickets and ${children} child tickets.`,
      hints: [
        'Use x and y to count the two types of ticket.',
        'One equation counts tickets, the other counts pounds.',
        `Add x and y for the attendance. Add ${a}x and ${b}y for the takings. Match each to its total.`,
      ],
      steps: [
        `Multiply the ticket count equation by the child price. This gives ${b}x + ${b}y = ${b * count}.`,
        `Subtract it from the takings equation to eliminate y. Now ${a - b}x = ${(a - b) * adults}, so x = ${adults}.`,
        `The other ${count} − ${adults} = ${children} tickets are for children.`,
      ],
    }
  }),

  family('rates', 'Working together', 'Stretch', pick => {
    const a = pick(2, 12)
    const b = a + pick(1, 10)
    const total = a * b
    const sum = a + b
    const answer = fraction(total, sum)
    const divisor = gcd(total, sum)
    const simplified = divisor > 1 ? ` Divide top and bottom by ${divisor} to get ${answer}.` : ''
    return {
      title: 'Fill the tank',
      story: `One pipe fills an empty tank in ${a} hours. A second pipe takes ${b} hours on its own. Both run together at their usual constant rates. How many hours will it take? Give an exact answer.`,
      unknown: 'The time in hours with both pipes running',
      distractors: ['The amount filled in one hour', 'The sum of the two separate filling times'],
      equation: `x/${a}+x/${b}=1`, answer, unit: 'hours',
      interpretation: `Both pipes fill the tank in ${answer} hours, faster than either pipe alone.`,
      hints: [
        'Use x for the number of hours both pipes are running.',
        `In one hour the first pipe fills 1/${a} of the tank. Find the fraction for the other pipe.`,
        `In x hours they fill x/${a} and x/${b} of a tank. Their combined work fills one tank.`,
      ],
      steps: [
        `Each hour, the two pipes fill 1/${a} and 1/${b} of the tank. After x hours the amounts must add up to one tank.`,
        `Multiply the equation through by ${total} to clear both denominators.`,
        `This gives ${b}x + ${a}x = ${total}, so x = ${total}/${sum}.${simplified}`,
      ],
      mistakes: [{ equation: `${a}x+${b}x=1`, feedback: 'A slower pipe takes more hours yet fills less each hour. Convert the times into rates.' }],
    }
  }),

  family('crew', 'Inverse proportion', 'Stretch', pick => {
    const share = pick(2, 6)
    const newTime = pick(2, 5)
    const cut = pick(1, 4)
    const time = newTime + cut
    const workers = share * newTime
    const extra = share * cut
    return {
      title: 'Doors open early',
      story: `${workers} workers can set out the seats in ${time} hours. The hall now needs to be ready ${cut} ${cut === 1 ? 'hour' : 'hours'} sooner. Everyone works at the same constant rate. How many extra workers are needed?`,
      unknown: 'The number of extra workers',
      distractors: ['The total number of workers needed', 'The number of hours now available'],
      equation: `(${workers}+x)*${newTime}=${workers}*${time}`, answer: extra, unit: 'workers',
      interpretation: `${extra} extra workers bring the team to ${workers + extra}. They can finish in ${newTime} hours.`,
      hints: [
        'Use x for extra workers. Everyone already on the team stays.',
        'The job needs the same total number of worker-hours, even with the tighter deadline.',
        `The new team has ${workers} + x workers and ${newTime} hours. Compare their product with the original worker-hours.`,
      ],
      steps: [
        `The work takes ${workers} × ${time} = ${workers * time} worker-hours.`,
        `There are ${time} − ${cut} = ${newTime} hours left, so the new team needs ${workers * time} ÷ ${newTime} = ${workers + extra} workers.`,
        `Subtract the original team of ${workers}. This leaves ${extra} extra workers.`,
      ],
      mistakes: [{ equation: `${newTime}x=${workers * time}`, feedback: 'Your x would count the whole team. Where are the workers already on the job?' }],
    }
  }),

  family('savings', 'Two percentage changes', 'Stretch', pick => {
    const a = pick(2, 6)
    const b = a === 2 ? pick(3, 6) : pick(1, a - 1)
    const hundreds = pick(1, 36)
    const first = hundreds * (100 + a)
    const final = first * (100 + b)
    const m = (100 + a) / 100
    const n = (100 + b) / 100
    return {
      title: 'Savings detective',
      story: `A savings balance grows by ${a}% in year one, then by ${b}% in year two. With no deposits or withdrawals, it ends at ${cash(final)}. How much was in the account at the start?`,
      unknown: 'The starting balance in pounds',
      distractors: ['The balance after year one', 'The total interest in pounds'],
      equation: `${m}*${n}*x=${final / 100}`, answer: hundreds * 100, unit: '£',
      interpretation: `The account started with £${hundreds * 100} and earned ${cash(final - hundreds * 10000)} in total.`,
      hints: [
        'Use x for the amount before any interest was added.',
        'Interest in year two is earned on the new balance. Use two multipliers.',
        `After one year the account holds ${m}x. Multiply that amount by ${n} to model year two.`,
      ],
      steps: [
        `Apply the first multiplier, ${m}, then the second, ${n}, to the starting balance.`,
        `Undo year two first. ${cash(final)} ÷ ${n} = £${first}.`,
        `Undo year one. £${first} ÷ ${m} = £${hundreds * 100}.`,
      ],
      mistakes: [{ equation: `${(100 + a + b) / 100}x=${final / 100}`, feedback: 'The second year includes interest on the first year’s interest. Apply the changes one at a time.' }],
    }
  }),
]
