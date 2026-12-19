import type { Tier } from './exam-papers.ts'
import { edexcelSessions } from './edexcel.ts'
import type { GenieTopic } from './maths-genie.ts'
import type { Level } from '../engine/index.ts'
import { questionTopics } from './question-topics.ts'

export const reviewedSeries = edexcelSessions.filter((session): session is keyof typeof questionTopics =>
  Object.hasOwn(questionTopics, session),
)

export function seriesTiers(level: Level): Tier[] {
  if (level === 1) return ['Foundation', 'Higher']
  return level === 0 ? ['Foundation'] : ['Higher']
}

function indexPaper(row: string) {
  const questions = new Map<string, number[]>()
  row.split(' ').forEach((entry, index) => {
    if (entry === '-') return
    for (const code of entry.split(',')) {
      const numbers = questions.get(code) ?? []
      numbers.push(index + 1)
      questions.set(code, numbers)
    }
  })
  return questions
}

// Build the index once so that typing in topic search never reparses the papers.
const series = reviewedSeries.map((session) => ({
  session,
  Foundation: questionTopics[session].Foundation.map(indexPaper),
  Higher: questionTopics[session].Higher.map(indexPaper),
}))

export function appearances(topic: GenieTopic, tier: Tier) {
  const matches = series.flatMap((entry) => {
    const papers = entry[tier].flatMap((index, i) => {
      const questions = index.get(topic.code)
      return questions ? [{ index: i, questions }] : []
    })
    // Several questions across multiple papers still contribute just one series.
    return papers.length ? [{ session: entry.session, papers }] : []
  })
  const total = series.length
  return { tier, matches, total, percentage: Math.round((100 * matches.length) / total) }
}
