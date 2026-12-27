import { equal, expression, InputError } from '../forge/expressions.ts'
import type { Question } from './types.ts'

// Only accept a label for a quantity named in the question. This is separate
// from q.variable: in “give y in terms of x”, the label is y and the input
// expression uses x. An nth-term rule in n must not be labelled “n =”.
const answerLabels = new Map([
  ['g2-one-step', 'x'], ['g3-brackets', 'x'], ['g4-both-sides', 'x'], ['g4-integer-bound', 'x'],
  ['g5-eliminate', 'x'], ['g5-sector', 'k'], ['g6-enlarge', 'x'], ['g6-perpendicular', 'y'],
  ['g7-surd', 'a'], ['g7-fractions', 'x'], ['g7-cosine', 'n'], ['g7-inverse', 't'],
  ['g8-minimum', 'y'], ['g8-vector', 'u+v'], ['g8-tangent', 'ot'], ['g8-reflections', 'u+v'],
  ['g9-touch', 'm'], ['g9-bag', 'n'], ['g9-cone', 'k'],
])

export function mark(q: Pick<Question, 'family' | 'answer' | 'variable'>, raw: string): 'correct' | 'invalid' | 'wrong' {
  if (raw.length > 80) return 'invalid'
  const variable = q.variable ?? ''
  let answer = raw.trim()
  const equals = answer.indexOf('=')
  if (equals !== -1) {
    const label = answer.slice(0, equals).replace(/\s+/g, '').toLowerCase()
    if (label !== answerLabels.get(q.family)) return 'invalid'
    answer = answer.slice(equals + 1).trim()
  }
  if (!variable) {
    // Arithmetic prompts must be worked out first. Accept a number or a
    // signed fraction, without treating malformed input as a wrong answer.
    if (!/^[+−–-]?(?:\d+\s*[/÷∕⁄]\s*\d+|\d+(?:\.\d*)?|\.\d+)$/.test(answer)) return 'invalid'
  }
  try {
    const input = expression(answer, variable)
    if (variable && !input.hasLetter) return 'invalid'
    // All four coefficients must agree exactly, even for factored answers.
    const expected = expression(q.answer, variable)
    return input.poly.every((c, i) => equal(c, expected.poly[i])) ? 'correct' : 'wrong'
  } catch (error) {
    if (error instanceof InputError) return 'invalid'
    throw error
  }
}
