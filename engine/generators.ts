import {
  fraction,
  gcd,
  random,
  topics,
  type Generator,
  type Level,
  type Topic,
  type Question,
} from './core.ts'

const percentages: Generator = (level, pick) => {
  const rate = pick(1, 8) * 5
  const n = pick(2, 30)
  const base = 20 * n
  const change = (rate * n) / 5
  if (level === 0)
    return {
      prompt: `Find ${rate}% of ${base}.`,
      answer: String(change),
      steps: [
        `5% is one twentieth, so 5% of ${base} is ${n}.`,
        `There are ${rate / 5} lots of 5% in ${rate}%. Multiply ${n} by ${rate / 5} to get ${change}.`,
      ],
    }
  if (level === 1)
    return {
      prompt: `A bike costs £${base}. The price increases by ${rate}%. What is the new price in pounds?`,
      unit: '£',
      answer: String(base + change),
      steps: [
        `The increase is ${base} × ${rate}/100 = £${change}.`,
        `Add this to the original price. £${base} + £${change} = £${base + change}.`,
      ],
    }
  if (level === 2)
    return {
      prompt: `A bike now costs £${base - change} after a ${rate}% discount. What was its original price in pounds?`,
      unit: '£',
      answer: String(base),
      steps: [
        `The sale price represents 100% − ${rate}% = ${100 - rate}% of the original.`,
        `Divide by the sale multiplier. ${base - change} ÷ ${(100 - rate) / 100} = £${base}.`,
      ],
    }
  const gain = pick(1, 8) * 5
  const factor = (100 + gain) * (100 - rate)
  const answer = (factor - 10000) / 100
  return {
    prompt: `A price rises by ${gain}%, then falls by ${rate}%. What is the overall percentage change? Use a negative number for a decrease.`,
    unit: '%',
    answer: String(answer),
    steps: [
      `The second change applies to the new price. Multiply the factors ${(100 + gain) / 100} × ${(100 - rate) / 100} = ${factor / 10000}.`,
      `Subtract 1 and multiply by 100 to get ${answer}%.`,
    ],
  }
}

const equations: Generator = (level, pick) => {
  const x = pick(2, 24)
  const a = pick(3, 10)
  const b = pick(2, 19)
  const c = pick(1, a - 2)
  if (level === 0)
    return {
      prompt: `Solve x + ${b} = ${x + b}.`,
      answer: String(x),
      steps: [`Subtract ${b} from both sides to leave x on its own.`, `x = ${x + b} − ${b} = ${x}.`],
    }
  if (level === 1)
    return {
      prompt: `Solve ${a}x − ${b} = ${a * x - b}.`,
      answer: String(x),
      steps: [`Add ${b} to both sides. ${a}x = ${a * x}.`, `Divide both sides by ${a} to get x = ${x}.`],
    }
  if (level === 2)
    return {
      prompt: `Solve ${a}(x + ${b}) = ${c === 1 ? '' : c}x + ${(a - c) * x + a * b}.`,
      answer: String(x),
      steps: [
        `Expand the left side to ${a}x + ${a * b}.`,
        `Subtract ${c === 1 ? '' : c}x and ${a * b} from both sides. ${a - c}x = ${(a - c) * x}.`,
        `Divide by ${a - c} to get x = ${x}.`,
      ],
    }
  // Construct a non-monic quadratic with opposite-sign roots.
  const middle = b - a * x
  const term = middle
    ? ` ${middle > 0 ? '+' : '−'} ${Math.abs(middle) === 1 ? '' : Math.abs(middle)}x`
    : ''
  return {
    prompt: `Find the positive solution of ${a}x²${term} − ${b * x} = 0.`,
    answer: String(x),
    steps: [
      `Find brackets with first terms multiplying to ${a}x² and constants multiplying to −${b * x}. Check the cross terms combine to ${middle === 0 ? '0' : middle + 'x'}.`,
      `Factorise to (${a}x + ${b})(x − ${x}) = 0.`,
      `Either x = −${fraction(b, a)} or x = ${x}. Only ${x} is positive.`,
    ],
  }
}

const ratio: Generator = (level, pick) => {
  const a = pick(2, 7)
  const b = a + pick(1, 6)
  const k = pick(3, 25)
  if (level === 0)
    return {
      prompt: `Share £${(a + b) * k} in the ratio ${a} : ${b}. How many pounds is the larger share?`,
      answer: String(b * k),
      unit: '£',
      steps: [
        `The ${a + b} equal parts are worth £${(a + b) * k} in total. Each part is worth £${k}.`,
        `The larger share is ${b} parts, so ${b} × £${k} = £${b * k}.`,
      ],
    }
  if (level === 1)
    return {
      prompt: `Red and blue beads are in the ratio ${a} : ${b}. There are ${(b - a) * k} more blue beads than red. How many beads are there in total?`,
      answer: String((a + b) * k),
      steps: [
        `The difference is ${b} − ${a} = ${b - a} part(s). Divide ${(b - a) * k} by ${b - a} to get ${k} beads per part.`,
        `There are ${a + b} parts altogether. ${a + b} × ${k} = ${(a + b) * k}.`,
      ],
    }
  if (level === 2)
    return {
      prompt: `Red and blue beads are in the ratio ${a} : ${b}. Adding ${(2 * b - a) * k} red beads makes the number of red beads twice the number of blue beads. How many blue beads are there?`,
      answer: String(b * k),
      steps: [
        `The blue count stays at ${b} parts. The red count rises from ${a} parts to ${2 * b} parts.`,
        `One part is ${(2 * b - a) * k} ÷ ${2 * b - a} = ${k}. Blue has ${b} parts, giving ${b * k} beads.`,
      ],
    }
  return {
    prompt: `y is inversely proportional to x². When x = ${a}, y = ${b * b * k}. Find y when x = ${b}.`,
    answer: String(a * a * k),
    steps: [
      `The product yx² stays constant. It is ${b * b * k} × ${a}² = ${b * b * k * a * a}.`,
      `Divide this constant by ${b}² to get y = ${a * a * k}.`,
    ],
  }
}

const measures: Generator = (level, pick) => {
  const a = pick(3, level === 2 ? 8 : 15)
  const b = a + pick(1, 9)
  const k = pick(2, 9)
  if (level === 0)
    return {
      prompt: `A rectangle measures ${a} cm by ${b} cm. Find its area in cm².`,
      unit: 'cm²',
      answer: String(a * b),
      steps: [
        'Area counts the unit squares in all rows.',
        `${a} rows of ${b} squares give ${a} × ${b} = ${a * b} cm².`,
      ],
    }
  if (level === 1)
    return {
      prompt: `A trapezium has parallel sides ${a} cm and ${b} cm and perpendicular height ${2 * k} cm. Find its area in cm².`,
      unit: 'cm²',
      answer: String((a + b) * k),
      steps: [
        `The average length of the parallel sides is (${a} + ${b}) ÷ 2 = ${(a + b) / 2} cm.`,
        `Multiply by the perpendicular height. ${(a + b) / 2} × ${2 * k} = ${(a + b) * k} cm².`,
      ],
    }
  if (level === 2) {
    const u = a * a - 1,
      v = 2 * a,
      w = a * a + 1
    return {
      prompt: `A right-angled triangle has hypotenuse ${w * k} cm and one shorter side of ${u * k} cm. Find the remaining length in cm.`,
      unit: 'cm',
      answer: String(v * k),
      steps: [
        `By Pythagoras’ theorem, the missing length squared is ${w * k}² − ${u * k}² = ${(v * k) ** 2}.`,
        `Take the positive square root to get ${v * k} cm.`,
      ],
    }
  }
  return {
    prompt: `Two similar solids have volumes in the ratio ${a ** 3} : ${b ** 3}. The smaller has surface area ${a * a * k} cm². Find the larger surface area in cm².`,
    answer: String(b * b * k),
    unit: 'cm²',
    steps: [
      `Take cube roots to get the length ratio ${a} : ${b}.`,
      `Square this for the area ratio ${a * a} : ${b * b}.`,
      `Scale the smaller area by ${b * b}/${a * a}. The larger area is ${b * b * k} cm².`,
    ],
  }
}

function simplify(a: number, b: number) {
  const divisor = gcd(a, b)
  return divisor === 1
    ? `The fraction ${a}/${b} is already in its simplest form.`
    : `Divide both parts of ${a}/${b} by ${divisor} to get ${fraction(a, b)}.`
}

const probability: Generator = (level, pick) => {
  const r = pick(2, 14),
    b = pick(2, 14)
  const n = r + b
  const bag = `A bag holds ${r} red and ${b} blue counters only.`
  const chances = `There are ${n} counters, of which ${r} are red.`
  if (level === 0)
    return {
      prompt: `${bag} One is chosen at random. What is the probability of red?`,
      answer: fraction(r, n),
      steps: [
        chances,
        `Divide the number of red counters by the total. P(red) = ${r}/${n}.`,
        simplify(r, n),
      ],
    }
  if (level === 1) {
    const trials = pick(3, 18)
    return {
      prompt: `${bag} A counter is drawn at random and replaced each time. In ${trials * n} draws, how many reds would you expect?`,
      answer: String(trials * r),
      steps: [
        chances,
        `Each draw has the same chance of red. Multiply ${trials * n} by ${r}/${n} to get ${trials * r} expected reds.`,
      ],
    }
  }
  const draw = `${bag} Two are chosen at random without replacement.`
  if (level === 2)
    return {
      prompt: `${draw} What is the probability that both are red?`,
      answer: fraction(r * (r - 1), n * (n - 1)),
      steps: [
        `The first is red with probability ${r}/${n}.`,
        `After one red is removed, ${r - 1} of the ${n - 1} remaining are red. Multiply ${r}/${n} by ${r - 1}/${n - 1}.`,
        simplify(r * (r - 1), n * (n - 1)),
      ],
    }
  const rr = r * (r - 1),
    possible = rr + 2 * r * b
  return {
    prompt: `${draw} Given that at least one is red, what is the probability that both are red?`,
    answer: fraction(rr, possible),
    steps: [
      `Count ordered pairs of individual counters. There are ${r} × ${r - 1} = ${rr} red-red pairs.`,
      `There are 2 × ${r} × ${b} = ${2 * r * b} mixed pairs. Exclude blue-blue pairs because at least one is red.`,
      `Of ${possible} possible pairs, ${rr} are both red. Divide ${rr} by ${possible}.`,
      simplify(rr, possible),
    ],
  }
}

const averages: Generator = (level, pick) => {
  const mean = pick(12, 40),
    spread = pick(2, 11)
  const group = pick(5, 22)
  if (level === 0)
    return {
      prompt: `Find the range of these numbers: ${mean}, ${mean - spread}, ${mean + 1}, ${mean + spread}, ${mean - 1}.`,
      answer: String(2 * spread),
      steps: [
        `The largest is ${mean + spread} and the smallest is ${mean - spread}.`,
        `Subtract to get the range. ${mean + spread} − ${mean - spread} = ${2 * spread}.`,
      ],
    }
  if (level === 1)
    return {
      prompt: `Four scores have a mean of ${mean}. Three scores are ${mean + 1}, ${mean - 1} and ${mean - spread}. What is the fourth?`,
      answer: String(mean + spread),
      steps: [
        `The total must be 4 × ${mean} = ${4 * mean}.`,
        `The known scores total ${3 * mean - spread}. Subtract this from ${4 * mean} to get ${mean + spread}.`,
      ],
    }
  const groups = `A group of ${group} has a mean score of ${mean + 2 * spread}.`
  if (level === 2)
    return {
      prompt: `${groups} Another group of ${2 * group} has a mean of ${mean - spread}. Find the combined mean.`,
      answer: String(mean),
      steps: [
        `Weight the means by the group sizes. The total is ${group} × ${mean + 2 * spread} + ${2 * group} × ${mean - spread} = ${3 * group * mean}.`,
        `Divide by the combined group size, ${3 * group}, to get ${mean}.`,
      ],
    }
  const multiplier = pick(2, 5)
  return {
    prompt: `A group of ${group} has a mean of ${mean + multiplier * spread}. A second group has a mean of ${mean - spread}. Together their mean is ${mean}. How many are in the second group?`,
    answer: String(group * multiplier),
    steps: [
      `Compare each group to the combined mean. The first group has ${group} × ${multiplier * spread} = ${group * multiplier * spread} extra points.`,
      `Each person in the second group accounts for a shortfall of ${spread} points on average.`,
      `Balance the extra points by dividing ${group * multiplier * spread} by ${spread} to get ${group * multiplier} people.`,
    ],
  }
}

const generators: Record<Topic, Generator> = {
  percentages,
  equations,
  ratio,
  measures,
  probability,
  averages,
}

export function generate(
  selected: readonly Topic[],
  level: Level,
  count: number,
  seed: number,
): Question[] {
  if (
    !selected.length ||
    !selected.every((t) => topics.includes(t)) ||
    !Number.isSafeInteger(seed) ||
    ![0, 1, 2, 3].includes(level) ||
    !Number.isInteger(count) ||
    count < 1 ||
    count > 20
  )
    throw new RangeError('Choose valid topics, a level from 0 to 3, 1–20 questions and an integer seed.')
  const pick = random(seed)
  const seen = new Set<string>()
  return Array.from({ length: count }, (_, index) => {
    const topic = selected[index % selected.length]
    for (let attempt = 0; attempt < 100; attempt++) {
      const item = generators[topic](level, pick)
      if (!seen.has(item.prompt)) {
        seen.add(item.prompt)
        return { ...item, level, topic }
      }
    }
    throw Error('Could not generate a distinct question.')
  })
}

export function daily(level: Level, date: string) {
  // Reject invalid calendar dates that JavaScript would roll into the next month.
  const day = new Date(date + 'T00:00:00Z')
  if (!Number.isFinite(day.getTime()) || day.toISOString().slice(0, 10) !== date)
    throw new RangeError('Choose a real date in YYYY-MM-DD format.')
  const seed = Number(date.replaceAll('-', ''))
  const start = random(seed)(0, topics.length - 1)
  return generate([...topics.slice(start), ...topics.slice(0, start)], level, 5, seed)
}
