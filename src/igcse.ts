import type { ExamYear, Tier } from './exam-papers.ts'
import { pmt, pmtDocument } from './model-answers.ts'

export const courses = ['Maths A', 'Maths B'] as const
export type Course = (typeof courses)[number]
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
  course: Course,
  year: (typeof internationalYears)[number],
  tier: Tier,
  regional: boolean,
) {
  const mathsA = course === 'Maths A'
  const directory = mathsA ? 'Edexcel-IGCSE-A' : 'Edexcel-IGCSE-B'
  return [1, 2].map((number) => {
    const id = mathsA ? number + tier[0] : String(number)
    const document = (kind: 'QP' | 'MS' | 'MA') => pmtDocument(directory, id, year, kind, regional)
    return {
      number,
      code: `${mathsA ? '4MA1/' + id : '4MB1/0' + id}${regional ? 'R' : ''}`,
      paper: document('QP'),
      scheme: document('MS'),
      answer:
        mathsA && answerYears.includes(year)
          ? ({ provider: pmt, url: document('MA') } as const)
          : undefined,
    }
  })
}
