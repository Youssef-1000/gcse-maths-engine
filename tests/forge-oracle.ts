import assert from 'node:assert/strict'
import type { Puzzle } from '../engine/forge/types.ts'

// Independent of the random source, generated equations, hints and marker.
// Read the quantities the pupil actually sees. If the story changes, review
// the number order, units and domain here before changing the expected model.
function givens(story: string, count?: number) {
  const clean = story.replace(/−/g, '-').replace(/,(?=\d{3}\b)/g, '')
  const values = (clean.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number)
  if (count !== undefined) assert.equal(values.length, count, story)
  assert.ok(values.every(Number.isFinite), story)
  return values
}

function count(n: number) {
  assert.ok(Number.isSafeInteger(n) && n > 0, 'Expected a positive whole number, got ' + n)
  return n
}

// Prevent floating-point artefacts from silently rounding fractions of a penny.
function pence(n: number) {
  const pennies = Math.round(n * 100)
  assert.ok(Math.abs(n * 100 - pennies) < 1e-8, 'Fractional penny in £' + n)
  return count(pennies)
}

function percentage(p: number) {
  assert.ok(p > 0 && p < 100)
}

function numericValue(s: string) {
  const clean = s.replace('−', '-')
  assert.match(clean, /^-?(?:\d+(?:\.\d+)?|\d+\/\d+)$/)
  const [a, b = 1] = clean.split('/').map(Number)
  assert.ok(b > 0)
  return a / b
}

export function expectedFromStory({ family, story }: Pick<Puzzle, 'family' | 'story'>): number[] {
  switch (family) {
    case 'tickets': {
      const [tickets, fee, total] = givens(story, 3)
      assert.ok(count(tickets) > 1)
      return [count((pence(total) - pence(fee)) / tickets) / 100]
    }
    case 'temperature': {
      const [rise, end] = givens(story, 2)
      assert.ok(rise > 0 && end < rise)
      return [-(rise - end)]
    }
    case 'shares': {
      const [a, b, total] = givens(story, 3)
      return [count(pence(total) / (count(a) + count(b))) / 100]
    }
    case 'border': {
      const [length, perimeter] = givens(story, 2)
      assert.ok(length > 0 && perimeter > 2 * length && perimeter < 4 * length)
      return [perimeter / 2 - length]
    }
    case 'triangle': {
      const [vertex] = givens(story, 1)
      assert.ok(vertex > 0 && vertex < 180)
      return [90 - vertex / 2]
    }
    case 'consecutive': {
      const [sum] = givens(story, 1)
      // The middle number equals the mean, even across zero.
      assert.ok(Number.isSafeInteger(sum / 3))
      return [count(sum / 3 - 1)]
    }
    case 'speed': {
      const [hours, distance] = givens(story, 2)
      assert.ok(hours > 0 && distance > 0)
      return [distance / hours]
    }
    case 'target': {
      const [a, b, mean] = givens(story, 3)
      const score = mean + (mean - a) + (mean - b)
      assert.ok([a, b, score].every(n => Number.isInteger(n) && n >= 0 && n <= 300))
      return [score]
    }
    case 'sale': {
      const [rate, saved] = givens(story, 2)
      percentage(rate)
      return [count(pence(saved) * 100 / rate) / 100]
    }
    case 'ages': {
      const [gap, years, factor] = givens(story, 3)
      // The age difference stays the same as both people grow older.
      const futureAge = count(gap) / (count(factor) - 1)
      return [count(futureAge - count(years))]
    }
    case 'taxis': {
      const [startA, rateA, startB, rateB] = givens(story, 4).map(pence)
      // A unique crossing needs distinct rates and reversed initial ordering.
      assert.ok((rateA - rateB) * (startB - startA) > 0)
      return [(startB - startA) / (rateA - rateB)]
    }
    case 'discount': {
      const [discount, paid] = givens(story, 2)
      percentage(discount)
      const reduction = pence(paid) * discount / (100 - discount)
      return [(pence(paid) + count(reduction)) / 100]
    }
    case 'rows': {
      const [first, increment, last] = givens(story, 3).map(count)
      assert.ok(first < last && last <= 10000)
      let row = 1
      for (let seats = first; seats < last; seats += increment) row++
      assert.equal(first + (row - 1) * increment, last)
      return [row]
    }
    case 'ratio': {
      const [small, large, difference] = givens(story, 3).map(count)
      assert.ok(large > small)
      return [difference / (large - small) * small]
    }
    case 'angles': {
      const [multiple, extra] = givens(story, 2)
      assert.ok(multiple > 0 && extra > 0 && extra < 180)
      return [(180 - extra) / (2 + multiple)]
    }
    case 'meet': {
      const [speedA, speedB, distance] = givens(story, 3)
      assert.ok(speedA > 0 && speedB > 0 && distance > 0)
      return [distance / (speedA + speedB)]
    }
    case 'packs': {
      const [n, extraInPack, loose, total] = givens(story, 4).map(count)
      return [count((total - loose) / n - extraInPack)]
    }
    case 'reading': {
      const [sat, a, sun, b, left] = givens(story, 5).map(count)
      assert.equal(sat, 1)
      assert.equal(sun, 1)
      // For every ab pages, a + b have been read.
      const pages = count(left * a * b / (a * b - a - b))
      count(pages / a)
      count(pages / b)
      return [pages]
    }
    case 'rectangle': {
      const [gap, area] = givens(story, 2)
      assert.ok(gap > 0 && area > 0)
      // Complete a square with the mean side length. Only the positive
      // square root gives two positive dimensions.
      return [Math.sqrt(area + (gap / 2) ** 2) - gap / 2]
    }
    case 'path': {
      const [width, height, area] = givens(story, 3)
      assert.ok(width > 0 && height > 0 && area > 0)
      // Four corner squares plus a strip on each original edge. This
      // grows strictly with positive width, so bisection gives one root.
      let low = 0
      let high = Math.sqrt(area)
      for (let i = 0; i < 55; i++) {
        const mid = (low + high) / 2
        if (4 * mid * mid + 2 * mid * (width + height) < area) low = mid
        else high = mid
      }
      return [(low + high) / 2]
    }
    case 'matches': {
      const [total] = givens(story, 1).map(count)
      assert.ok(total <= 10000)
      // Each additional entrant plays every previous entrant exactly once.
      let games = 0
      let teams = 1
      while (games < total) games += teams++
      assert.equal(games, total)
      return [teams]
    }
    case 'square': {
      const [increase, factor] = givens(story, 2)
      assert.ok(increase > 0 && factor > 1)
      return [increase / (Math.sqrt(factor) - 1)]
    }
    case 'rates': {
      const [first, second] = givens(story, 2)
      assert.ok(first > 0 && second > 0)
      return [1 / (1 / first + 1 / second)]
    }
    case 'crew': {
      const [workers, time, cut] = givens(story, 3).map(count)
      // The extra crew must cover all the worker-hours lost.
      return [count(workers * cut / (time - cut))]
    }
    case 'savings': {
      const [a, b, balance] = givens(story, 3)
      percentage(a)
      percentage(b)
      const afterFirst = count(pence(balance) * 100 / (100 + b))
      return [count(afterFirst * 100 / (100 + a)) / 100]
    }
    case 'cafe': {
      const [a, b, c, d, e, f] = givens(story, 6)
      for (const n of [a, b, d, e]) count(n)
      const det = a * e - b * d
      assert.notEqual(det, 0)
      return [
        count((pence(c) * e - b * pence(f)) / det) / 100,
        count((a * pence(f) - pence(c) * d) / det) / 100,
      ]
    }
    case 'arena': {
      const [priceA, priceB, tickets, total] = givens(story, 4)
      assert.ok(count(tickets) <= 10000)
      const [a, b, sales] = [priceA, priceB, total].map(pence)
      assert.notEqual(a, b)
      const matches = []
      for (let x = 0; x <= tickets; x++)
        if (x * a + (tickets - x) * b === sales) matches.push([x, tickets - x])
      assert.equal(matches.length, 1)
      return matches[0]
    }
    default:
      throw new Error('Missing independent check for ' + family)
  }
}

const units: Record<string, string> = {
  tickets: '£', temperature: '°C', shares: '£', border: 'm', triangle: '°', consecutive: '',
  speed: 'km/h', target: 'points', sale: '£', ages: 'years', taxis: 'miles', discount: '£',
  rows: '', ratio: 'ml', angles: '°', meet: 'hours', packs: 'beads', reading: 'pages',
  rectangle: 'm', path: 'm', matches: 'teams', square: 'cm', cafe: '£', arena: 'tickets',
  rates: 'hours', crew: 'workers', savings: '£',
}

// Check every numerical claim in the final sentence. The cyclists' answer
// is converted from hours to minutes, followed by two distances.
function interpretation(q: Puzzle, answers: number[]) {
  const [x] = answers
  const [a, b, c, d] = givens(q.story)
  switch (q.family) {
    case 'shares': return [x, a * x, c - a * x]
    case 'consecutive': return [x, x + 1, x + 2]
    case 'ages': return [x, b, x + b, c * (x + b)]
    case 'taxis': return [x, c + d * x]
    case 'discount': return [x, x - b]
    case 'rows': return [x, c, x - 1]
    case 'ratio': return [x, x + c]
    case 'angles': return [x, a * x, 180 - x - a * x]
    case 'meet': return [60 * x, a * x, c - a * x]
    case 'packs': return [x, b]
    case 'reading': return [x, x / b, x / d]
    case 'rectangle': return [x, b / x, b]
    case 'path': return [x, a + 2 * x, b + 2 * x]
    case 'matches': return [x, 2 * a / x]
    case 'square': return [x, x + a]
    case 'crew': return [x, a + x, a * b / (a + x)]
    case 'savings': return [x, c - x]
    default: return answers
  }
}

export function verifyStory(q: Puzzle) {
  const expected = expectedFromStory(q)
  assert.equal(q.answers.length, expected.length)
  assert.equal(q.units.length, expected.length)
  assert.equal(q.equations.length, expected.length)
  for (const [i, answer] of q.answers.entries()) {
    assert.equal(q.units[i], units[q.family])
    assert.ok(Math.abs(numericValue(answer) - expected[i]) < 1e-8, q.story + ' → ' + answer + ', expected ' + expected[i])
  }
  const interpreted = q.interpretation.replace('−', '-').match(/-?\d+(?:\.\d+|\/\d+)?/g) ?? []
  const claims = interpretation(q, expected)
  assert.equal(interpreted.length, claims.length, q.interpretation)
  for (const [i, value] of claims.entries())
    assert.ok(Math.abs(numericValue(interpreted[i]) - value) < 1e-8, q.interpretation)
  const choices = [q.unknown, ...q.distractors]
  assert.equal(new Set(choices).size, 3)
  assert.equal(new Set(q.hints).size, 3)
  assert.ok(q.steps.length >= 2)
  for (const text of [q.story, q.interpretation, q.title, ...choices, ...q.hints, ...q.steps]) {
    assert.ok(text.trim())
    assert.doesNotMatch(text, /NaN|undefined|Infinity|\[object|\$\{/)
  }
}
