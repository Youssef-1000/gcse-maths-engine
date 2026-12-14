import { examPapers, years, type Tier } from './exam-papers.ts'
import { pmt, type ModelAnswer } from './model-answers.ts'

// Public 1MA1 series, in reverse chronological order. No summer sittings in 2020 or 2021.
// Use each session as the key: November papers are independent of that year's summer papers.
export const edexcelSessions = [
  'June 2025',
  'November 2024',
  'June 2024',
  'November 2023',
  'June 2023',
  'November 2022',
  'June 2022',
  'November 2021',
  'November 2020',
  'November 2019',
  'June 2019',
  'November 2018',
  'June 2018',
  'November 2017',
  'June 2017',
] as const
export type EdexcelSession = (typeof edexcelSessions)[number]

export function sharedJuneYear(session: EdexcelSession) {
  return years.find((year) => session === 'June ' + year)
}

// Additional pairs published in Physics & Maths Tutor's Edexcel archive.
// Only reviewed sessions above are addressable. Verify all files against the provider indexes.
function archivePaper(session: EdexcelSession, tier: Tier, number: number) {
  const id = number + tier[0]
  const year = session.slice(-4)
  const month = session.startsWith('June') ? 'June' : 'Nov'
  const base = 'https://pmt.physicsandmathstutor.com/download/Maths/GCSE/Past-Papers/Edexcel/Paper-' + id
  const file = (kind: 'QP' | 'MS') => `${base}/${kind}/${month}%20${year}%20${kind}.pdf`
  const answer: ModelAnswer | undefined =
    session === 'November 2020'
      ? undefined
      : {
          provider: 'Maths Genie',
          url: `https://old-asset.mathsgenie.co.uk/papers/${id.toLowerCase()}${month.toLowerCase()}${year}ans.pdf`,
        }
  return {
    code: '1MA1/' + id,
    number,
    type: number === 1 ? 'Non-calculator' : 'Calculator',
    source: pmt,
    paper: file('QP'),
    scheme: file('MS'),
    answer,
  }
}

export function edexcelPapers(session: EdexcelSession, tier: Tier) {
  const year = sharedJuneYear(session)
  if (!year) return [1, 2, 3].map((number) => archivePaper(session, tier, number))
  const existing = examPapers('Pearson Edexcel', year, tier)
  if (year === '2019' && tier === 'Foundation') {
    existing.splice(1, 0, archivePaper(session, tier, 2))
  }
  return existing
}
