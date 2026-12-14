import type { ExamYear, Tier } from './exam-papers.ts'
import type { GenieTopic } from './maths-genie.ts'
import type { Level } from '../engine/index.ts'

// SpawnPoint Maths review of the public Pearson Edexcel 1MA1 June papers.
// Each row contains our Maths Genie topic tags for papers 1, 2 and 3, in order.
// Only the relevant grade bands are tagged (1–5 Foundation, 4–9 Higher).
type PaperTags = [string, string, string]
export const reviewedYears = ['2025', '2024', '2023'] as const satisfies readonly ExamYear[]
type ReviewedYear = (typeof reviewedYears)[number]

export const seriesTags: Record<ReviewedYear, Record<Tier, PaperTags>> = {
  '2025': {
    Foundation: [
      '1.1 1.2 1.3 1.4 1.7 1.11 2.1 2.4 2.5 2.6 2.7 2.8 2.9 2.10 2.15 2.16 3.2 3.3 3.5 3.6 3.11 4.3 4.10 4.11 4.19 5.4 5.9 5.14 5.15 5.21',
      '1.3 1.4 1.8 1.9 2.1 2.4 2.5 2.6 2.10 2.11 2.14 2.17 3.4 3.5 3.7 3.14 3.16 3.18 3.20 4.2 4.3 4.4 4.5 4.6 4.12 4.13 4.15 4.19 5.5 5.9 5.19',
      '1.4 1.5 1.6 1.7 1.9 1.11 1.12 2.1 2.2 2.3 2.4 2.5 2.10 2.11 2.12 2.13 3.1 3.7 3.8 3.9 3.10 3.11 3.12 3.19 4.2 4.7 4.8 4.9 4.16 4.18 5.5 5.6 5.7 5.11 5.13',
    ],
    Higher: [
      '4.2 4.3 4.5 4.8 4.11 4.19 5.4 5.9 5.18 6.1 7.1 7.3 7.9 7.16 7.17 8.3 8.7',
      '4.2 4.3 4.6 4.15 5.5 5.14 5.15 5.19 5.22 6.2 6.3 6.4 6.5 6.7 6.8 6.12 7.8 7.12 7.15 8.6',
      '4.2 4.8 4.9 4.14 4.19 5.3 5.4 5.5 5.6 5.8 5.10 5.16 5.23 6.2 6.10 7.2 7.6 7.8 7.11 7.17 8.1 8.9 8.10',
    ],
  },
  '2024': {
    Foundation: [
      '1.2 1.6 1.7 1.8 1.9 1.10 2.1 2.4 2.5 2.8 2.10 2.11 2.12 2.14 2.15 2.16 3.2 3.3 3.4 3.5 3.7 3.12 3.14 3.17 3.18 4.5 4.7 4.19 5.3 5.14 5.15 5.23',
      '1.4 1.7 1.8 1.11 1.12 1.13 2.1 2.2 2.4 2.5 2.6 2.10 2.12 3.5 3.7 3.8 3.10 3.13 4.3 4.4 4.6 4.9 4.10 4.15 4.18 4.19 5.2 5.5 5.9 5.13 5.18',
      '1.3 1.4 1.5 1.6 1.11 2.1 2.5 2.6 2.7 2.10 2.14 2.15 2.17 3.4 3.6 3.7 3.11 3.13 3.15 3.17 3.20 4.1 4.2 4.3 4.8 4.14 4.17 5.5 5.6 5.22',
    ],
    Higher: [
      '4.2 4.7 4.12 4.13 4.19 5.8 5.9 5.10 5.11 5.14 5.15 5.17 5.18 5.23 6.1 6.5 7.1 7.8 7.16 7.17',
      '4.3 4.6 4.9 4.10 4.19 5.2 5.9 5.19 6.7 6.8 6.11 7.1 7.2 7.3 7.14 7.17 8.2 8.4 8.6 8.7 8.8 8.10',
      '4.1 4.3 4.11 4.13 4.14 4.17 5.1 5.4 5.5 5.8 5.21 5.22 6.3 6.4 6.9 6.12 7.2 7.5 7.6 7.9 7.11 7.12 8.3',
    ],
  },
  '2023': {
    Foundation: [
      '1.2 1.5 1.6 1.8 1.11 1.12 2.1 2.5 2.6 2.7 2.9 2.10 2.14 3.2 3.3 3.5 3.6 3.7 3.15 4.2 4.7 4.8 4.12 4.13 4.14 4.19 4.20 5.3 5.5 5.12 5.13 5.20 5.22 5.23',
      '1.3 1.4 1.7 1.9 1.11 2.1 2.2 2.5 2.6 2.10 2.11 2.12 2.14 3.1 3.4 3.5 3.7 3.11 3.12 3.17 3.19 4.1 4.3 4.4 4.5 4.6 5.1 5.5 5.9 5.10',
      '1.3 1.4 1.6 1.8 2.1 2.5 2.6 2.11 2.12 2.14 2.15 2.17 3.4 3.5 3.7 3.8 3.11 3.12 3.14 3.17 4.2 4.3 4.4 4.8 4.10 4.16 5.2 5.4 5.5 5.9',
    ],
    Higher: [
      '4.2 4.11 4.12 4.13 4.14 4.19 4.20 5.2 5.3 5.5 5.12 5.16 5.22 5.23 6.2 6.3 6.6 6.10 7.1 7.7 7.9 7.15 8.6',
      '4.1 4.3 4.5 4.6 4.9 4.11 4.19 5.1 5.11 5.19 5.21 6.8 6.11 7.2 7.5 7.6 7.10 7.12 7.16 8.2 8.3 8.5',
      '4.2 4.3 4.4 4.8 4.10 5.2 5.5 5.7 5.8 5.9 5.16 5.17 5.19 5.21 6.1 6.5 6.9 6.12 7.6 7.8 7.13 7.17 8.3 8.9 8.11',
    ],
  },
}

export function seriesTier(grade: number, level: Level): Tier {
  if (grade <= 3) return 'Foundation'
  if (grade >= 6) return 'Higher'
  return level >= 2 ? 'Higher' : 'Foundation'
}

export function appearances(topic: GenieTopic, level: Level) {
  const tier = seriesTier(topic.grade, level)
  const matches = reviewedYears
    .map((year) => ({
      year,
      papers: seriesTags[year][tier].flatMap((codes, i) =>
        codes.split(' ').includes(topic.code) ? [i + 1] : [],
      ),
    }))
    .filter((series) => series.papers.length)
  const total = reviewedYears.length
  return { tier, matches, total, percentage: Math.round((100 * matches.length) / total) }
}
