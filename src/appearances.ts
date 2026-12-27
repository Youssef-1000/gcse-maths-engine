import type { Tier } from './exam-papers.ts'
import { edexcelSessions } from './edexcel-sessions.ts'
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

type PaperMatch = { index: number; questions: number[] }
type SeriesMatch = { session: (typeof reviewedSeries)[number]; papers: PaperMatch[] }

// Group all hits for a topic in one series, even if it appears on several papers.
function indexTier(tier: Tier) {
  const byTopic = new Map<string, SeriesMatch[]>()
  for (const session of reviewedSeries) {
    questionTopics[session][tier].forEach((row, index) => {
      for (const [code, questions] of indexPaper(row)) {
        const matches = byTopic.get(code) ?? []
        if (matches.at(-1)?.session !== session) matches.push({ session, papers: [] })
        matches.at(-1)!.papers.push({ index, questions })
        byTopic.set(code, matches)
      }
    })
  }
  return byTopic
}

// Only Edexcel topic views need this data. Reuse it across searches.
const indexes: Partial<Record<Tier, ReturnType<typeof indexTier>>> = {}

export function appearances(topic: GenieTopic, tier: Tier) {
  indexes[tier] ??= indexTier(tier)
  const matches = indexes[tier].get(topic.code) ?? []
  const total = reviewedSeries.length
  return { tier, matches, total, percentage: Math.round((100 * matches.length) / total) }
}
