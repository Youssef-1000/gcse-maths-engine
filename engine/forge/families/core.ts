import { gcd } from '../../core.ts'
import { cash, family } from './tools.ts'

export const core = [
  family('ages', 'Changing ages', 'Core', pick => {
    const factor = pick(2, 3)
    const future = pick(2, 5)
    const younger = pick(3, factor === 3 ? 7 : 12)
    const gap = (younger + future) * (factor - 1)
    return {
      title: 'Fast forward',
      story: `Sam is ${gap} years older than Ali. In ${future} years, Sam will be ${factor} times as old as Ali. How old is Ali now?`,
      unknown: 'Ali’s age now',
      distractors: ['Ali’s age on that future birthday', 'Sam’s age now'],
      equation: `x+${gap}+${future}=${factor}(x+${future})`, answer: younger, unit: 'years',
      interpretation: `Ali is ${younger} now. In ${future} years Ali will be ${younger + future} and Sam will be ${younger + future + gap}.`,
      hints: [
        'Use x for Ali’s age now. Sam is already older.',
        `Both get ${future} years older before the age comparison is made.`,
        `Sam’s future age must equal ${factor}(x + ${future}). Express that same age using the gap.`,
      ],
      steps: [
        `Their future ages are x + ${future} for Ali and x + ${gap + future} for Sam.`,
        `Expand the comparison. x + ${gap + future} = ${factor}x + ${factor * future}.`,
        factor === 2
          ? `Subtract x and ${factor * future} from both sides to get x = ${younger}.`
          : `Subtract x and ${factor * future} from both sides. This leaves 2x = ${2 * younger}, so x = ${younger}.`,
      ],
      mistakes: [
        { equation: `x+${gap}=${factor}x`, feedback: 'You compared their ages today. When does the comparison apply?' },
        { equation: `x+${gap}+${future}=${factor}x+${future}`, feedback: 'Multiply Ali’s whole future age. Which part needs brackets?' },
      ],
    }
  }),

  family('taxis', 'Comparing fares', 'Core', pick => {
    const distance = pick(3, 14)
    const a = 100 * pick(2, 4)
    const d = 10 * pick(11, 19)
    const diff = 10 * pick(2, 5)
    const b = d + diff
    const c = a + distance * diff
    return {
      title: 'Taxi showdown',
      story: `Taxi A costs ${cash(a)} plus ${cash(b)} per mile. Taxi B costs ${cash(c)} plus ${cash(d)} per mile. At what distance in miles do the fares match?`,
      unknown: 'The journey distance in miles',
      distractors: ['The fare in pounds when prices match', 'The difference between the starting fees'],
      equation: `${a / 100}+${b / 100}x=${c / 100}+${d / 100}x`, answer: distance, unit: 'miles',
      interpretation: `At ${distance} miles both taxis cost ${cash(a + distance * b)}.`,
      hints: [
        'Both taxis travel the same number of miles, x.',
        'Each fare has one starting fee and a charge that depends on the distance.',
        `In pounds, Taxi A costs ${a / 100} + ${b / 100}x. Set it equal to the fare for Taxi B.`,
      ],
      steps: [
        'Multiply each price per mile by x and add the matching starting fee. Set the two totals equal.',
        `Subtract ${d / 100}x and ${a / 100} from both sides to get ${diff / 100}x = ${(c - a) / 100}.`,
        `Divide by ${diff / 100} to find x = ${distance}.`,
      ],
      mistakes: [{ equation: `(${a / 100}+${b / 100})x=(${c / 100}+${d / 100})x`, feedback: 'Are the starting fees charged once or on every mile?' }],
    }
  }),

  family('discount', 'Reverse percentages', 'Core', pick => {
    const discount = pick(2, 9) * 5
    const original = 5 * pick(31, 136)
    const paid = original * (100 - discount)
    return {
      title: 'Bike bargain',
      story: `A shop reduces the price of a bike by ${discount}%. It now costs ${cash(paid)}. How much did it cost before the sale?`,
      unknown: 'The original price of the bike',
      distractors: ['The saving in pounds', 'The reduced price of the bike'],
      equation: `${(100 - discount) / 100}x=${paid / 100}`, answer: original, unit: '£',
      interpretation: `The bike originally cost £${original}. The saving is ${cash(original * discount)}.`,
      hints: [
        'The original price x is the full 100%.',
        `Subtract ${discount}% from 100% to find what the customer actually pays.`,
        `Express ${100 - discount}% of x as a decimal times x. This is the sale price.`,
      ],
      steps: [
        `The sale price is ${100 - discount}% of x. The multiplier is ${(100 - discount) / 100}.`,
        `Undo that multiplication. x = ${paid / 100} ÷ ${(100 - discount) / 100} = ${original}.`,
      ],
      mistakes: [
        { equation: `${discount / 100}x=${paid / 100}`, feedback: 'The percentage off gives the saving. What percentage do you pay?' },
        { equation: `x=${paid / 100}*${(100 + discount) / 100}`, feedback: 'The discount came from the original price. Adding that percentage to a smaller amount gives a different saving.' },
      ],
    }
  }),

  family('rows', 'Linear sequences', 'Core', pick => {
    const first = pick(12, 32)
    const step = pick(2, 6)
    const row = pick(7, 24)
    const seats = first + step * (row - 1)
    return {
      title: 'Stadium seats',
      story: `The front row is row one and has ${first} seats. Each row behind it has ${step} more seats than the previous row. Which row has ${seats} seats?`,
      unknown: 'The row number',
      distractors: ['The number of seats in the final row', 'The number of gaps from the front row'],
      equation: `${first}+${step}(x-1)=${seats}`, answer: row, unit: '',
      interpretation: `Row ${row} has ${seats} seats, after ${row - 1} increases.`,
      hints: [
        'Use x for a row number. Start counting rows at one.',
        'Row one has no increases. Row two has one increase. How many increases lead to row x?',
        `The extra seats are ${step}(x − 1). Add them to the number in the front row.`,
      ],
      steps: [
        `From row one to row x there are x − 1 increases of ${step} seats each.`,
        `The extra ${seats - first} seats correspond to ${seats - first} ÷ ${step} = ${row - 1} increases.`,
        `Add one for the front row, so x = ${row}.`,
      ],
      mistakes: [{ equation: `${first}+${step}x=${seats}`, feedback: 'Test your rule on row one. Does it give exactly the starting number of seats?' }],
    }
  }),

  family('ratio', 'Ratio and difference', 'Core', pick => {
    const a = pick(2, 6)
    let b = a + pick(1, 5)
    while (gcd(a, b) > 1) b++
    const share = pick(10, 124)
    const gap = (b - a) * share
    return {
      title: 'The perfect purple',
      story: `A mural needs red and blue paint in the ratio ${a} : ${b}. The mix uses ${gap} ml more blue paint than red. How many millilitres of red paint are there?`,
      unknown: 'The volume of red paint in ml',
      distractors: ['The volume of blue paint in ml', 'The volume of one ratio part in ml'],
      equation: `${b}x/${a}-x=${gap}`, answer: a * share, unit: 'ml',
      interpretation: `The mix uses ${a * share} ml of red paint and ${b * share} ml of blue paint.`,
      hints: [
        `Red paint is x ml. That accounts for ${a} ratio parts.`,
        `One part is x ÷ ${a}. How many parts of blue do you need?`,
        `Blue uses ${b}x ÷ ${a} ml. Subtract the red volume to get the difference.`,
      ],
      steps: [
        `If red is x, then blue is ${b}/${a} of x. The difference is ${gap} ml.`,
        `Multiply by ${a} to remove the fraction. ${b}x − ${a}x = ${gap * a}.`,
        b - a === 1
          ? `The left side simplifies to x, giving ${a * share} ml of red paint.`
          : `Collect the terms and divide by ${b - a}. The red volume is x = ${a * share}.`,
      ],
      picture: { kind: 'split', labels: [`Red · ${a} parts`, `Blue · ${b} parts`] },
      mistakes: [{ equation: `${b}x-${a}x=${gap}`, feedback: `That would make x one part. The question asks for all ${a} parts of red paint.` }],
    }
  }),

  family('angles', 'Angle relationships', 'Core', pick => {
    const multiple = pick(2, 4)
    const small = pick(17, Math.floor(166 / (multiple + 2)))
    const extra = 180 - (multiple + 2) * small
    return {
      title: 'Kite workshop',
      story: `A kite panel is a triangle. One angle is ${multiple} times the smallest angle. The remaining angle is ${extra}° larger than the smallest. Find the smallest angle.`,
      unknown: 'The smallest angle in degrees',
      distractors: ['The largest angle in degrees', 'The sum of the two larger angles'],
      equation: `x+${multiple}x+(x+${extra})=180`, answer: small, unit: '°',
      interpretation: `The smallest angle is ${small}°. The others are ${small * multiple}° and ${small + extra}°.`,
      hints: [
        'Use x for the smallest angle. Both other angles depend on it.',
        `One angle is ${multiple}x. The extra ${extra}° belongs to the remaining angle.`,
        `Combine x, ${multiple}x and x + ${extra}. What do the three angles in a triangle add up to?`,
      ],
      steps: [
        `All three angles total 180°. Collect the x terms to get ${multiple + 2}x + ${extra} = 180.`,
        `Subtract ${extra} to leave ${180 - extra}. Divide by ${multiple + 2} to obtain x = ${small}.`,
      ],
      picture: { kind: 'triangle', degrees: [small, multiple * small, small + extra], angles: ['x°', `${multiple}x°`, `(x + ${extra})°`] },
      mistakes: [{ equation: `x+${multiple}x+${extra}=180`, feedback: 'The extra degrees describe a difference. What must you add them to?' }],
    }
  }),

  family('meet', 'Meeting on a route', 'Core', pick => {
    const a = pick(10, 19)
    const b = a + pick(2, 9)
    const quarters = pick(3, 12)
    const distance = (a + b) * quarters / 4
    const time = quarters / 4
    return {
      title: 'Canal ride',
      story: `Two cyclists start at the same time from opposite ends of a canal. They ride towards each other at ${a} km/h and ${b} km/h. The route is ${distance} km. How many hours until they meet?`,
      unknown: 'The time in hours until they meet',
      distractors: ['The distance the faster cyclist rides', 'Their combined speed in km/h'],
      equation: `${a}x+${b}x=${distance}`, answer: time, unit: 'hours',
      interpretation: `They meet after ${quarters * 15} minutes. The two distances are ${a * time} km and ${b * time} km.`,
      hints: [
        'They travel for the same number of hours, x.',
        'Distance equals speed times time. Write a distance for each rider.',
        `One covers ${a}x km and the other ${b}x km. Together they cover the route.`,
      ],
      steps: [
        'As the cyclists approach one another their distances add up to the whole route.',
        `The gap closes by ${a + b} km each hour. x = ${distance} ÷ ${a + b} = ${time}.`,
        `To convert to minutes, multiply by 60. This gives ${quarters * 15} minutes.`,
      ],
      picture: { kind: 'split', labels: [`${a}x km`, `${b}x km`] },
      mistakes: [{ equation: `${b}x-${a}x=${distance}`, feedback: 'The cyclists are moving towards each other. Do their distances add up or cancel?' }],
    }
  }),

  family('packs', 'Brackets and groups', 'Core', pick => {
    const kits = pick(3, 18)
    const stars = pick(2, 7)
    const round = pick(8, 39)
    const loose = pick(2, 16)
    const total = kits * (round + stars) + loose
    return {
      title: 'Bracelet kits',
      story: `There are ${kits} identical bead kits. Each contains ${stars} star beads and some round beads. With ${loose} loose beads added, there are ${total} beads. How many round beads are in each kit?`,
      unknown: 'The round beads in one kit',
      distractors: ['All the beads in one kit', 'The round beads across all the kits'],
      equation: `${kits}(x+${stars})+${loose}=${total}`, answer: round, unit: 'beads',
      interpretation: `Each kit has ${round} round beads and ${stars} star beads.`,
      hints: [
        'Use x for the round beads in just one kit.',
        'Both types of bead are repeated with every kit. Loose beads are added once.',
        `The kits contain ${kits}(x + ${stars}) beads. What else contributes to the total?`,
      ],
      steps: [
        `Removing the ${loose} loose beads leaves ${total - loose} beads in the kits.`,
        `Divide by ${kits} to find x + ${stars} = ${round + stars} beads per kit.`,
        `Subtract the ${stars} star beads to get x = ${round}.`,
      ],
      mistakes: [
        { equation: `${kits}(x+${stars}+${loose})=${total}`, feedback: 'The loose beads sit outside the kits. How many times should you count them?' },
        { equation: `${kits}x+${stars}+${loose}=${total}`, feedback: 'The star beads come with every kit. Which terms should be grouped?' },
      ],
    }
  }),

  family('reading', 'Fractions of a whole', 'Core', pick => {
    const a = pick(3, 5)
    const candidate = a + pick(1, 4)
    const b = a === 3 && candidate === 6 ? 8 : candidate
    const book = a * b * pick(Math.ceil(120 / (a * b)), Math.floor(384 / (a * b)))
    const left = book - book / a - book / b
    return {
      title: 'One more chapter',
      story: `Jo reads 1/${a} of a book on Saturday and a further 1/${b} of the whole book on Sunday. There are ${left} pages left to read. How many pages are in the book?`,
      unknown: 'The total number of pages in the book',
      distractors: ['The pages read on Saturday', 'The pages read over the whole weekend'],
      equation: `x-x/${a}-x/${b}=${left}`, answer: book, unit: 'pages',
      interpretation: `The book has ${book} pages. Jo read ${book / a} on Saturday and ${book / b} on Sunday.`,
      hints: [
        'Use x for the whole book. Both fractions refer to this same total.',
        `Jo reads x ÷ ${a} pages on Saturday and x ÷ ${b} pages on Sunday.`,
        'Subtract both amounts from x. Which number counts the unread pages?',
      ],
      steps: [
        'The number left equals the whole book minus the two amounts read.',
        `Multiply by ${a * b} to remove both fractions. ${a * b}x − ${b}x − ${a}x = ${left * a * b}.`,
        `Collect the terms. ${a * b - a - b}x = ${left * a * b}, so x = ${book}.`,
      ],
      mistakes: [{ equation: `x/${a}+x/${b}=${left}`, feedback: 'Your left side counts pages already read. Which quantity counts the pages left?' }],
    }
  }),
]
