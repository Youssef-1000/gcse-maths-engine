import { gcd } from '../../core.ts'
import { cash, family } from './tools.ts'

export const starter = [
  family('tickets', 'Tickets and a fee', 'Starter', (pick, seed) => {
    const n = seed === 0 ? 3 : pick(2, 8)
    const fee = seed === 0 ? 4 : pick(1, 5)
    const price = seed === 0 ? 9 : pick(6, 16)
    const total = n * price + fee
    return {
      title: 'Cinema night',
      story: `${n} identical cinema tickets and a single £${fee} booking fee cost £${total} altogether. How much does one ticket cost?`,
      unknown: 'The price of one ticket',
      distractors: ['The price of all the tickets together', 'The booking fee'],
      equation: `${n}x+${fee}=${total}`, answer: price, unit: '£',
      interpretation: `One cinema ticket costs £${price}.`,
      hints: [
        'Use x for one ticket, before the fee.',
        `For ${n} tickets, add x to itself ${n} times. How many times is the fee paid?`,
        `Start with ${n}x + ${fee}. What does that total match?`,
      ],
      steps: [
        `The tickets cost ${n}x. The booking fee adds £${fee} once to the whole order.`,
        `Subtract ${fee} from ${total} to get ${n}x = ${n * price}.`,
        `Divide both sides by ${n}. That gives x = ${price}.`,
      ],
      mistakes: [
        { equation: `${n}(x+${fee})=${total}`, feedback: 'Is the booking fee paid once or for each ticket?' },
        { equation: `${n}x=${total}`, feedback: 'The total also includes a booking fee. Where will it go?' },
      ],
    }
  }),

  family('temperature', 'Negative temperatures', 'Starter', pick => {
    const morning = -pick(1, 14)
    const noon = pick(1, 10)
    const rise = noon - morning
    return {
      title: 'Ice at dawn',
      story: `At a mountain weather station, the temperature rose by ${rise}°C from dawn to noon. At noon it was ${noon}°C. What was it at dawn?`,
      unknown: 'The temperature at dawn',
      distractors: ['The change in temperature', 'The temperature at noon'],
      equation: `x+${rise}=${noon}`, answer: morning, unit: '°C',
      interpretation: `The temperature at dawn was −${-morning}°C, below freezing.`,
      hints: [
        'Use x for the reading before the temperature rose.',
        'Follow the change forwards from dawn to noon.',
        `The reading at noon is x + ${rise}. Which number gives that reading?`,
      ],
      steps: [
        `A rise moves the temperature ${rise} degrees up the number line, ending at ${noon}.`,
        `To get back to dawn, move ${rise} degrees down. That gives x = ${noon} − ${rise} = −${-morning}.`,
      ],
      mistakes: [{ equation: `x-${rise}=${noon}`, feedback: 'From dawn to noon the temperature went up. Which sign moves up?' }],
    }
  }),

  family('shares', 'Equal shares in a ratio', 'Starter', pick => {
    const a = pick(2, 5)
    let b = a + pick(1, 4)
    while (gcd(a, b) > 1) b++
    const share = 5 * pick(3, 24)
    const total = (a + b) * share
    return {
      title: 'Dance prize',
      story: `Two dance crews split a prize in the ratio ${a} : ${b}. The prize is £${total}. How much is one part of this ratio worth?`,
      unknown: 'The value of one ratio part',
      distractors: ['The prize for the first crew', 'The prize for the second crew'],
      equation: `${a}x+${b}x=${total}`, answer: share, unit: '£',
      interpretation: `Each part is worth £${share}. The crews get £${a * share} and £${b * share}.`,
      hints: [
        'Use x for the amount in one part of the stated ratio.',
        'Both crews get several parts of exactly the same value.',
        `One crew gets ${a}x and the other gets ${b}x. They share the whole prize.`,
      ],
      steps: [
        `There are ${a} + ${b} = ${a + b} equal parts in the given split.`,
        `Divide the prize by that many parts. x = ${total} ÷ ${a + b} = ${share}.`,
      ],
      picture: { kind: 'split', labels: [`${a}x`, `${b}x`] },
      mistakes: [{ equation: `${b}x-${a}x=${total}`, feedback: 'Does the prize give the sum of the two awards or the difference between them?' }],
    }
  }),

  family('border', 'Perimeter', 'Starter', pick => {
    const width = pick(4, 18)
    const length = width + pick(2, 14)
    const perimeter = 2 * (width + length)
    return {
      title: 'Wildlife pond',
      story: `A rectangular wildlife pond is ${length} m long. Its four sides measure ${perimeter} m in total. How wide is it?`,
      unknown: 'The width of the pond in metres',
      distractors: ['The total distance around the pond', 'The combined length of the two short sides'],
      equation: `2(x+${length})=${perimeter}`, answer: width, unit: 'm',
      interpretation: `The pond is ${width} m wide.`,
      hints: [
        'Use x for one short side of the pond.',
        'Walk around the rectangle. You pass two long and two short sides.',
        `One long side and one short side give ${length} + x. How many such pairs are there?`,
      ],
      steps: [
        `Both pairs of adjacent sides have the same total length. Together they give ${perimeter} m.`,
        `Halve the perimeter to get x + ${length} = ${perimeter / 2}.`,
        `Subtract the known length to get x = ${width}.`,
      ],
      picture: { kind: 'rectangle', width: `${length} m`, height: 'x m' },
      mistakes: [
        { equation: `${length}x=${perimeter}`, feedback: 'Multiplying length by width gives area. Think about walking around the edge.' },
        { equation: `x+${length}=${perimeter}`, feedback: 'You have found two sides. Have you included their opposite sides?' },
      ],
    }
  }),

  family('triangle', 'Equal angles', 'Starter', pick => {
    const candidate = pick(25, 76)
    const base = candidate >= 60 ? candidate + 1 : candidate
    const angle = 180 - 2 * base
    return {
      title: 'Set sail',
      story: `A triangular sail has a top angle of ${angle}°. The two angles at its base are equal. How large is each base angle?`,
      unknown: 'The size of one base angle',
      distractors: ['The sum of both base angles', 'The size of the top angle'],
      equation: `2x+${angle}=180`, answer: base, unit: '°',
      interpretation: `Each base angle is ${base}°.`,
      hints: [
        'Use x for one of the two equal angles.',
        'The three interior angles of any triangle add to 180°.',
        `The three angles are x, x and ${angle}°. Combine all three.`,
      ],
      steps: [
        `Two equal angles contribute 2x to the 180° total.`,
        `After subtracting the top angle, ${180 - angle}° remains. Halve this to get x = ${base}.`,
      ],
      picture: { kind: 'triangle', degrees: [angle, base, base], angles: [`${angle}°`, 'x°', 'x°'] },
      mistakes: [{ equation: `x+${angle}=180`, feedback: 'The base has two corners. Include both equal angles.' }],
    }
  }),

  family('consecutive', 'Consecutive integers', 'Starter', pick => {
    const first = pick(11, 280)
    const total = 3 * first + 3
    return {
      title: 'Locker code',
      story: `Three lockers have consecutive whole numbers. The numbers add up to ${total}. What is the smallest locker number?`,
      unknown: 'The smallest locker number',
      distractors: ['The middle locker number', 'The largest locker number'],
      equation: `x+(x+1)+(x+2)=${total}`, answer: first, unit: '',
      interpretation: `The first locker is number ${first}. The next two are ${first + 1} and ${first + 2}.`,
      hints: [
        'Use x for the first of the three numbers.',
        'Consecutive numbers increase by one each time.',
        'You have x, x + 1 and x + 2. How can you represent their total?',
      ],
      steps: [
        'The numbers are x, x + 1 and x + 2. Adding them gives 3x + 3.',
        `Subtract 3 to get 3x = ${total - 3}. Divide by 3 to find x = ${first}.`,
      ],
      mistakes: [{ equation: `3x=${total}`, feedback: 'Three equal numbers would give 3x. What do the second and third numbers add?' }],
    }
  }),

  family('speed', 'Speed and distance', 'Starter', pick => {
    const time = pick(2, 6)
    const speed = pick(46, 112)
    const distance = speed * time
    return {
      title: 'Coast to city',
      story: `A train journey takes ${time} hours and covers ${distance} km. What is the average speed in kilometres per hour?`,
      unknown: 'The average speed in km/h',
      distractors: ['The full distance in kilometres', 'The time in hours'],
      equation: `${time}x=${distance}`, answer: speed, unit: 'km/h',
      interpretation: `The train averages ${speed} km/h over the journey.`,
      hints: [
        'Use x for how many kilometres the train covers in an average hour.',
        'Multiply average speed by time to get the whole distance.',
        `After ${time} hours the distance is ${time}x. Match it to the route length.`,
      ],
      steps: [
        `Travelling at an average speed of x km/h for ${time} hours covers ${time}x km.`,
        `Divide the distance by the time. x = ${distance} ÷ ${time} = ${speed}.`,
      ],
      mistakes: [{ equation: `x/${time}=${distance}`, feedback: 'Speed already means distance per hour. How can you get the distance over several hours?' }],
    }
  }),

  family('target', 'Mean scores', 'Starter', pick => {
    const mean = pick(90, 167)
    const first = mean - pick(8, 39)
    const second = mean + pick(2, 26)
    const last = 3 * mean - first - second
    return {
      title: 'One game left',
      story: `Nia scores ${first} and ${second} in her first two bowling games. What score does she need in game three for a mean score of ${mean}?`,
      unknown: 'The score in the third game',
      distractors: ['The total score for three games', 'The mean of the first two scores'],
      equation: `(${first}+${second}+x)/3=${mean}`, answer: last, unit: 'points',
      interpretation: `Nia needs ${last} points in her third game.`,
      hints: [
        'Use x for the score that is still missing.',
        'The mean includes all three games, even the one still to play.',
        `The total score is ${first} + ${second} + x. Divide the whole total by three.`,
      ],
      steps: [
        `A mean of ${mean} over three games requires a total of 3 × ${mean} = ${3 * mean}.`,
        `Nia has already scored ${first + second}. The missing score is ${3 * mean} − ${first + second} = ${last}.`,
      ],
      mistakes: [{ equation: `${first}+${second}+x/3=${mean}`, feedback: 'Without brackets only the last score is divided by three. What needs averaging?' }],
    }
  }),

  family('sale', 'Percentage saved', 'Starter', pick => {
    const percent = 5 * pick(2, 9)
    const price = pick(24, 126)
    const saving = percent * price
    return {
      title: 'Fresh trainers',
      story: `A ${percent}% discount saves Lou ${cash(saving)} on a pair of trainers. What was the original price?`,
      unknown: 'The price before the discount',
      distractors: ['The price after the discount', 'The amount saved'],
      equation: `${percent}/100*x=${saving / 100}`, answer: price, unit: '£',
      interpretation: `The trainers originally cost £${price}.`,
      hints: [
        'Use x for the full price, which represents 100%.',
        'The saving is the part taken away from the original price.',
        `${percent}% of x is (${percent} ÷ 100) × x. Which amount does that describe?`,
      ],
      steps: [
        `The discount is ${percent}/100 of the full price. It comes to ${cash(saving)}.`,
        `Divide the saving by ${percent / 100}. The original price is ${cash(saving)} ÷ ${percent / 100} = £${price}.`,
      ],
      mistakes: [{ equation: `${100 - percent}/100*x=${saving / 100}`, feedback: 'Is the money given in the question what Lou paid or what Lou saved?' }],
    }
  }),
]
