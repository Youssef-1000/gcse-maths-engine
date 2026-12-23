import { catalog } from './catalog.ts'
import { internationalByCode } from './igcse-topics.ts'
import { gradeLabel, type GenieTopic } from './maths-genie.ts'
import { phrases, topicFamilies, transformations } from './topic-phrases.ts'

// Keep the words that describe the maths, including short labels such as x and y.
const filler = new Set((
  'a an the of to with on for in into and or by at from between my me i we you is are was be how ' +
  'do does did can could would should what which where when please help need want learn revise practice ' +
  'practise questions question topic called using use work working out find finding calculate calculating ' +
  'get know understand about that this those there it its has have maths gcse ' +
  'learning doing whats im dont remember forgot name stuff things thing'
).split(' '))

const variants: Record<string, string> = {
  adding: 'add', subtracting: 'subtract', multiplying: 'multiply', dividing: 'divide',
  solving: 'solve', flipping: 'flip', turning: 'turn', sliding: 'slide', moving: 'move',
  drawing: 'draw', plotting: 'plot', expanding: 'expand', simplifying: 'simplify',
  factorising: 'factorise', rearranging: 'rearrange', sharing: 'share', splitting: 'split',
  solids: '3d', chances: 'chance', sides: 'side', graphing: 'draw',
  converting: 'convert', percent: 'percentage', angled: 'angle', overlapping: 'overlap',
}

function words(text: string) {
  const cleaned = text.slice(0, 256).toLowerCase()
    .replace(/\d+(?:\.\d+)?\s*%\s+of\s+[£$]?\d+(?:\.\d+)?/g, 'percentage of an amount')
    .replace(/\b(?:3|three)[ -]*(?:d|dimensional)\b/g, '3d')
    .replace(/\b(?:2|two)[ -]*(?:d|dimensional)\b/g, '2d')
    .replace(/\bfind x[?.! ]*$/, 'solve x')
    .replace(/y\s*=\s*mx\s*\+\s*[bc]\b/g, 'y mx c')
    .replace(/a\s*\^?\s*[²2]\s*\+\s*b\s*\^?\s*[²2]/g, 'pythagoras')
    .replace(/\bc\s*\^?\s*[²2]\s*=\s*pythagoras|pythagoras\s*=\s*c\s*\^?\s*[²2]/g, 'pythagoras')
    .replace(/[²]|\^2\b/g, ' squared ')
    .replace(/π/g, ' pi ')
    .replace(/%|per cent\b/g, ' percentage ')
    .replace(/iz(e|ing)\b/g, 'is$1')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
  const tokens = cleaned.split(' ').filter((w) => w && !filler.has(w))
  return [...new Set(tokens.map((w) => Object.hasOwn(variants, w) ? variants[w] : w))]
}

const titlePriority = 5
type Phrase = { tokens: string[]; booklet: number; priority: number }
const index = new Map<string, Phrase[]>()

// Build only for topics actually searched. Never cache a student's input.
function vocabulary(topic: GenieTopic) {
  const cached = index.get(topic.code)
  if (cached) return cached
  const skill = internationalByCode.get(topic.code)?.sharedSkill ?? topic.code
  const entries: Phrase[] = []
  function add(text: string, booklet = 0, priority = 0) {
    entries.push({ tokens: words(text), booklet, priority })
  }
  // Prefer the directory title in a tie and place broad diagnostic categories last.
  add(topic.title, 0, titlePriority)
  add(gradeLabel(topic.grade))
  for (const phrase of phrases[skill] ?? []) add(phrase)
  for (const { codes, skills, category } of Object.values(catalog)) {
    codes.forEach((code, i) => {
      if (code === skill) {
        add(skills[i])
        add(category, 0, -3)
      }
    })
  }
  topic.booklets.forEach(({ name }, i) => {
    if (name) add(name, i)
  })
  if (skill === '3.17') {
    for (const [name, terms] of Object.entries(transformations)) {
      const booklet = topic.booklets.findIndex((b) => b.name === name)
      for (const term of terms) add(term, Math.max(0, booklet))
    }
  }
  for (const { skills, terms } of topicFamilies) {
    if (skills.includes(skill)) {
      for (const term of terms) add(term, 0, -5)
    }
  }
  index.set(topic.code, entries)
  return entries
}

// A single missing, extra, swapped or mistyped letter. Avoid guessing short
// words, where small changes can switch the maths entirely (sin, cos, tan).
function near(a: string, b: string) {
  if (Math.min(a.length, b.length) < 4 || Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  if (a.length !== b.length) {
    return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1)
  }
  return a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
}

function similarity(word: string, token: string) {
  if (word === token || word + 's' === token || token + 's' === word) return 1
  if (word.length >= 2 && token.startsWith(word)) return 0.85
  return near(word, token) ? 0.75 : 0
}

// Words like 'shape' and 'number' are useful in a phrase but too vague
// on their own to pull unrelated lessons into a longer search.
const generic = new Set((
  'shape shapes number numbers term terms step grade one two three value values other any change changing ' +
  'real life harder draw writing write simple work problem problems rule rules method example examples'
).split(' '))

// A complete word match always beats a guess. For instance, searching for
// 'chance' shouldn't also bring up percentage 'change'.
const completeMatch = 110

function match(topic: GenieTopic, query: string[]) {
  let score = 0
  let booklet = 0
  let hint = 0
  for (const entry of vocabulary(topic)) {
    const { tokens } = entry
    if (!tokens.length) continue
    let total = 0
    let exact = 0
    for (const word of query) {
      let best = 0
      for (const token of tokens) best = Math.max(best, similarity(word, token))
      total += best
      if (best === 1 && word.length >= 2 && !generic.has(word)) exact++
    }
    // Preserve an explicitly named topic, booklet or familiar phrase even
    // when another part of the question matches a different topic better.
    if (query.length > 1 && exact) {
      const named = tokens.every(token => query.some(word => similarity(word, token) === 1))
      const title = entry.priority === titlePriority
      if (named || title) {
        const strength = (named ? 20 : 0) + 10 * exact + entry.priority
        if (strength > hint) {
          hint = strength
          if (!score) booklet = entry.booklet
        }
      }
    }
    // Prefer a complete description, then the shortest matching phrase.
    // Allow a spare word in longer descriptions, never a lone weak match.
    if (total < query.length * 0.66 || (query.length > 1 && total <= 1)) continue
    const coverage = total / query.length
    const precision = Math.min(total / tokens.length, 1)
    const rank = (coverage === 1 ? completeMatch : 0) + 80 * coverage + 20 * precision + entry.priority
    if (rank > score) {
      score = rank
      booklet = entry.booklet
    }
  }
  // Break partial ties in favour of an explicit name, e.g. "3D shapes cylinder".
  const rank = score >= completeMatch ? score : Math.max(score, hint) + hint / 100
  return { score: rank, booklet, hint }
}

export function searchTopics(topics: GenieTopic[], grades: number[], text: string) {
  const query = text.trim()
  const exactCode = /^\d+\.\d+$/.test(query)
  const gradeRequest = query.match(/\bgrade\s*([1-9])(?:\s*\/\s*9)?\b/i)
  const terms = words(gradeRequest ? query.replace(gradeRequest[0], '') : query)
  const gradeOnly = gradeRequest && !terms.length
  const groups = grades.map((grade) => {
    const results = []
    if (gradeRequest && grade !== Math.min(8, Number(gradeRequest[1]))) return { grade, results: [] }
    for (const topic of topics) {
      if (topic.grade !== grade) continue
      if (!query || gradeOnly || (exactCode && query === topic.code.replace(/^i/, ''))) {
        results.push({ topic, score: 1, booklet: 0, hint: 0 })
      } else if (!exactCode && terms.length) {
        const result = match(topic, terms)
        if (result.score) results.push({ topic, ...result })
      }
    }
    results.sort((a, b) => b.score - a.score)
    return { grade, results }
  })
  if (groups.some((group) => group.results[0]?.score >= completeMatch)) {
    for (const group of groups) {
      group.results = group.results.filter((result) => result.score >= completeMatch || result.hint)
    }
  }
  // Stable ties preserve the student's recommended grade order.
  return groups
    .filter((group) => group.results.length)
    .sort((a, b) => b.results[0].score - a.results[0].score)
}
