import assert from 'node:assert/strict'
import { checkAnswer, checkModel } from '../engine/forge/algebra.ts'
import { combine, equal, expression, minus, times } from '../engine/forge/expressions.ts'
import { mystery, options, remaining, type Challenge } from '../engine/forge/challenge.ts'
import type { Family, Puzzle } from '../engine/forge/types.ts'
import { verifyStory } from './forge-oracle.ts'

// These are integration checks after independent reconstruction from the story.
// Substitution checks the printed equation separately from the model marker.
function holds(line: string, values: string[]) {
  const sides = line.replace(/[xy]/g, v => '(' + values[v === 'x' ? 0 : 1] + ')').split('=')
  assert.equal(sides.length, 2)
  return checkAnswer('(' + sides[0] + ')-(' + sides[1] + ')', '0')
}

// Read the actual worked lines, including chains like x = 1 − 6 = −5.
// Treat English words, punctuation and units as separators. The square
// template's square roots are all exact integers.
export function verifySteps(q: Puzzle) {
  const text = q.steps.join('|')
  const calculations = text.replace(/[a-zA-Z]{2,}/g, '|').replace(/\.(?!\d)/g, '|')
    .replaceAll('£', '').replace(/√(\d+)/g, (_, n) => String(Math.sqrt(Number(n))))
    .split(/[^\dxy=.+×÷²−/() ]+/)
  let checked = 0
  for (const calculation of calculations) {
    if (!calculation.includes('=')) continue
    const terms = calculation.split('=')
    for (let i = 1; i < terms.length; i++) {
      const line = terms[i - 1] + '=' + terms[i]
      assert.ok(holds(line, q.answers), 'Check the working in ' + line)
      // Factoring can keep the positive answer while corrupting the
      // discarded root. Check the full quadratic in these steps too.
      if (/²|[)x]\s*\(/.test(line)) assert.ok(checkModel(q, [line]).ok, line)
      checked++
    }
  }
  assert.ok(checked > 0)
  assert.equal(checked, text.split('=').length - 1)
}

function residual(line: string, letters: string) {
  const [lhs, rhs] = line.split('=')
  return combine(expression(lhs, letters).poly, expression(rhs, letters).poly, minus)
}

// Checking a known answer by substitution alone could miss an unwanted
// second root or a pair of linearly dependent equations.
export function verifyEquationShape({ family, equations, alternatives }: Pick<Puzzle, 'family' | 'equations' | 'alternatives'>) {
  if (equations.length === 2) {
    const [, a, b, sq1] = residual(equations[0], 'xy')
    const [, c, d, sq2] = residual(equations[1], 'xy')
    assert.ok(!sq1.n && !sq2.n && !equal(times(a, d), times(b, c)), 'Expected two independent linear equations')
    return
  }
  const [constant, linear, , square] = residual(equations[0], 'x')
  if (['path', 'rectangle', 'matches', 'square'].includes(family)) {
    // All four ask for a strictly positive length or team count. Opposite
    // signs here give two real roots with negative product, hence one positive.
    assert.ok(square.n * constant.n < 0n, 'Expected one positive root')
  } else assert.ok(!square.n && linear.n, 'Expected one linear solution')
  for (const line of alternatives ?? []) {
    const [, x, , x2] = residual(line, 'x')
    assert.ok(!x2.n && x.n, 'Review any new nonlinear alternative separately')
  }
}

function verifyMarker(q: Puzzle) {
  function mark(lines: string[], correct: boolean, variable = 'x') {
    const { ok, kind, message } = checkModel(q, lines, variable)
    assert.equal(ok, correct, lines.join(', ') + ' → ' + kind + ' ' + message)
    return message
  }
  mark(q.equations, true)
  mark(q.equations.map(line => line.split('=').reverse().join('=')).reverse(), true)
  if (q.answers.length === 1) mark([q.equations[0].replaceAll('x', 'n')], true, 'n')
  for (const equation of q.alternatives ?? []) {
    assert.ok(holds(equation, q.answers), equation)
    mark([equation], true)
  }
  mark(q.answers.map((answer, i) => (i ? 'y=' : 'x=') + answer), false)
  for (const [i, line] of q.equations.entries()) {
    assert.ok(holds(line, q.answers), line + ' fails at ' + q.answers.join(', '))
    const answer = q.answers[i]
    assert.ok(checkAnswer('(' + answer + ')*2/2', answer))
    assert.ok(!checkAnswer('(' + answer + ')+1', answer))
  }
  for (const { equation, feedback } of q.mistakes ?? []) {
    assert.ok(feedback.trim())
    assert.ok(!holds(equation, q.answers), 'A misconception holds at the correct answer → ' + equation)
    assert.equal(mark([equation], false), feedback)
  }
}

function verifyDiagram(q: Puzzle) {
  const shape = q.picture
  if (!shape) return
  const figures = q.story.match(/\d+(?:\.\d+)?/g)!
  const total = figures.at(-1)!
  switch (shape.kind) {
    case 'triangle': {
      const sum = shape.angles.map(angle => angle.replace('°', '')).join('+')
      assert.ok(holds(sum + '=180', q.answers), sum)
      shape.angles.forEach((angle, i) => {
        assert.ok(shape.degrees[i] > 0 && holds(angle.replace('°', '') + '=' + shape.degrees[i], q.answers))
      })
      break
    }
    case 'split':
      if (q.family === 'ratio') {
        assert.deepEqual(shape.labels, ['Red · ' + figures[0] + ' parts', 'Blue · ' + figures[1] + ' parts'])
      } else {
        const parts = shape.labels.map(label => label.replace(' km', ''))
        assert.ok(holds(parts.join('+') + '=' + total, q.answers))
      }
      break
    case 'rectangle': {
      const width = shape.width.replace(' m', '')
      const height = shape.height.replace(' m', '')
      let measure = q.family === 'border'
        ? '2*(' + width + '+' + height + ')'
        : '(' + width + ')*(' + height + ')'
      if (shape.inner) {
        assert.equal(shape.inner.width, figures[1] + ' m')
        assert.equal(shape.inner.height, figures[0] + ' m')
        measure += '-' + figures[0] + '*' + figures[1]
      }
      assert.ok(holds(measure + '=' + total, q.answers), measure)
    }
  }
}

// Interpret the visible number clue separately from the hidden predicate.
function fits(clue: string, n: number): boolean {
  const last = Number(String(n).at(-1))
  if (clue.includes('less than 5')) return last < 5
  if (clue.includes('at least 5')) return last >= 5
  const factor = clue.match(/multiple of (\d+)/)
  if (factor) return Number.isInteger(n / Number(factor[1]))
  const remainder = clue.match(/by (\d+) and the remainder is (\d+)/)
  if (remainder) return Number.isInteger((n - Number(remainder[2])) / Number(remainder[1]))
  assert.match(clue, /(?:even|odd) number/)
  // A digit sum is odd if the count of odd digits is odd.
  const value = clue.includes('digits') ? String(n).replace(/[02468]/g, '').length : last
  return value % 2 === (clue.includes('odd') ? 1 : 0)
}

function verifyMystery(challenge: Challenge) {
  const { story, unknown, distractors } = challenge.puzzle
  assert.deepEqual(new Set(options(challenge)), new Set([unknown, ...distractors]))
  const m = mystery(challenge)
  assert.equal(story.slice(m.start, m.start + m.length), String(m.number))
  assert.equal(new Set(m.tiles).size, 8)
  const possible = m.tiles.filter(n => fits(m.clue, n))
  assert.deepEqual(m.possible, possible)
  assert.ok(possible.includes(m.number) && possible.length >= 3 && possible.length <= 5)
  // Follow the higher/lower feedback. A midpoint strategy always wins
  // within three guesses, even if several tiles fit the initial clue.
  const guesses: number[] = []
  let candidates = possible
  for (let turn = 0; turn < 3; turn++) {
    const guess = candidates[Math.floor(candidates.length / 2)]
    if (guess === m.number) return
    guesses.push(guess)
    const next = remaining(m, guesses)
    assert.ok(next.length < candidates.length && next.includes(m.number))
    candidates = next
  }
  assert.fail('Clue and feedback did not lead to the missing quantity')
}

export function verifySeed(family: Family, seed: number) {
  try {
    const q = family.generate(seed)
    assert.equal(q.family, family.id)
    assert.equal(q.difficulty, family.difficulty)
    verifyStory(q)
    verifyEquationShape(q)
    verifySteps(q)
    verifyDiagram(q)
    verifyMystery({ puzzle: q, seed })
    verifyMarker(q)
    return q
  } catch (error) {
    throw new Error('Review ' + family.id + ' at seed ' + seed, { cause: error })
  }
}
