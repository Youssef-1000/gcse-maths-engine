import type { ExamYear } from './exam-papers.ts'
import type { Board } from './resources.ts'

// Public directory entries only. The providers retain their rights to all documents.
export const genieIndex = 'https://old.mathsgenie.co.uk/papers.php'
export const pmtIndex = 'https://www.physicsandmathstutor.com/past-papers/gcse-maths/'
export const pmt = 'Physics & Maths Tutor'
export type ModelAnswer = { provider: 'Maths Genie' | typeof pmt; url: string }

export function pmtDocument(
  course: 'AQA' | 'OCR' | 'Edexcel-IGCSE-A' | 'Edexcel-IGCSE-B',
  id: string,
  year: ExamYear,
  kind: 'QP' | 'MS' | 'MA',
  regional = false,
) {
  const base = 'https://pmt.physicsandmathstutor.com/download/Maths/GCSE/Past-Papers/'
  const file = encodeURIComponent(`June ${year}${regional ? ' (R)' : ''} ${kind}`)
  const upper = course === 'AQA' && id === '2F' && year === '2019' && kind === 'MA'
  return `${base}${course}/Paper-${id}/${kind}/${file}.${upper ? 'PDF' : 'pdf'}`
}

const coverage: Record<Board, ExamYear[]> = {
  'Pearson Edexcel': ['2024', '2023', '2022', '2019', '2018'],
  AQA: ['2024', '2023', '2022', '2019', '2018'],
  OCR: ['2019', '2018'],
}

// Called only for existing question paper / mark scheme pairs.
export function gcseAnswer(board: Board, year: ExamYear, code: string): ModelAnswer | undefined {
  if (!coverage[board].includes(year)) return
  const id = code.split('/')[1].replace(/^0/, '')
  if (board === 'Pearson Edexcel') {
    const month = id.startsWith('1') && (year === '2023' || year === '2024') ? 'may' : 'june'
    return {
      provider: 'Maths Genie',
      url: `https://old-asset.mathsgenie.co.uk/papers/${id.toLowerCase()}${month}${year}ans.pdf`,
    }
  }
  return { provider: pmt, url: pmtDocument(board, id, year, 'MA') }
}
