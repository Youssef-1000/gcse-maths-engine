import type { ExamYear, Tier } from './exam-papers.ts'
import { pmt, pmtDocument } from './model-answers.ts'

export const internationalYears = [
  '2025',
  '2024',
  '2023',
  '2022',
  '2019',
  '2018',
] as const satisfies readonly ExamYear[]
const answerYears: ExamYear[] = ['2023', '2022', '2019', '2018']

export function internationalPapers(
  year: (typeof internationalYears)[number],
  tier: Tier,
  regional: boolean,
) {
  const directory = 'Edexcel-IGCSE-A'
  return [1, 2].map((number) => {
    const id = number + tier[0]
    const document = (kind: 'QP' | 'MS' | 'MA') => pmtDocument(directory, id, year, kind, regional)
    return {
      number,
      code: `4MA1/${id}${regional ? 'R' : ''}`,
      paper: document('QP'),
      scheme: document('MS'),
      answer:
        answerYears.includes(year)
          ? ({ provider: pmt, url: document('MA') } as const)
          : undefined,
    }
  })
}
