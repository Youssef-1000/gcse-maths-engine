import { examPapers, years, hosts, type Tier } from './exam-papers.ts'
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

// Pearson uses different paths and date conventions across sittings.
// Keep exact published filenames, including case, for the November sessions.
type Pair = [paper: string, scheme: string]
type NovemberFiles = { host: 'Pearson' | 'PearsonLegacy' } & Record<Tier, [Pair, Pair, Pair]>

const novemberFiles: Partial<Record<EdexcelSession, NovemberFiles>> = {
  'November 2024': {
    host: 'Pearson',
    Foundation: [
      ['1ma1-1f-que-20241107.pdf', '1ma1-1f-rms-20250109.pdf'],
      ['1ma1-2f-que-20241109.pdf', '1ma1-2f-rms-20250109.pdf'],
      ['1ma1-3f-que-20241112.pdf', '1ma1-3f-rms-20250109.pdf'],
    ],
    Higher: [
      ['1ma1-1h-que-20241107.pdf', '1ma1-1h-rms-20250109.pdf'],
      ['1ma1-2h-que-20241109.pdf', '1ma1-2h-rms-20250109.pdf'],
      ['1ma1-3h-que-20241112.pdf', '1ma1-3h-rms-20250109.pdf'],
    ],
  },
  'November 2023': {
    host: 'Pearson',
    Foundation: [
      ['1ma1-1f-que-20231109.pdf', '1ma1-1f-rms-20240111.pdf'],
      ['1ma1-2f-que-20231111.pdf', '1ma1-2f-rms-20240111.pdf'],
      ['1ma1-3f-que-20231114.pdf', '1ma1-3f-rms-20240111.pdf'],
    ],
    Higher: [
      ['1ma1-1h-que-20231109.pdf', '1ma1-1h-rms-20240111.pdf'],
      ['1ma1-2h-que-20231111.pdf', '1ma1-2h-rms-20240111.pdf'],
      ['1ma1-3h-que-20231114.pdf', '1ma1-3h-rms-20240111.pdf'],
    ],
  },
  'November 2022': {
    host: 'PearsonLegacy',
    Foundation: [
      ['1ma1-1f-que-20221102.pdf', '1ma1-1f-rms-20230112.pdf'],
      ['1ma1-2f-que-20221104.pdf', '1ma1-2f-rms-20230112.pdf'],
      ['1ma1-3f-que-20221108.pdf', '1ma1-3f-rms-20230112.pdf'],
    ],
    Higher: [
      ['1ma1-1h-que-20221102.pdf', '1ma1-1h-rms-20230112.pdf'],
      ['1ma1-2h-que-20221104.pdf', '1ma1-2h-rms-20230112.pdf'],
      ['1ma1-3h-que-20221108.pdf', '1ma1-3h-rms-20230112.pdf'],
    ],
  },
  'November 2021': {
    host: 'PearsonLegacy',
    Foundation: [
      ['1ma1-1f-que-20211103.pdf', '1ma1-1f-rms-20220113.pdf'],
      ['1ma1-2f-que-20211105.pdf', '1ma1-2f-rms-20220113.pdf'],
      ['1ma1-3f-que-20211109.pdf', '1ma1-3f-rms-20220113.pdf'],
    ],
    Higher: [
      ['1ma1-1h-que-20211103.pdf', '1ma1-1h-rms-20220113.pdf'],
      ['1ma1-2h-que-20211105.pdf', '1ma1-2h-rms-20220113.pdf'],
      ['1ma1-3h-que-20211109.pdf', '1ma1-3h-rms-20220113.pdf'],
    ],
  },
  'November 2020': {
    host: 'PearsonLegacy',
    Foundation: [
      ['1ma1-1f-que-20201104.pdf', '1MA1_1F_msc_20210114.pdf'],
      ['1MA1_2F_que_20201106.pdf', '1MA1_2F_msc_20210114.pdf'],
      ['1ma1-3f-que-20201110.pdf', '1MA1_3F_msc_20210114.pdf'],
    ],
    Higher: [
      ['1MA1_1H_que_20201104.pdf', '1MA1_1H_msc_20210114.pdf'],
      ['1ma1-2h-que-20201106.pdf', '1MA1_2H_msc_20210114.pdf'],
      ['1ma1-3h-que-20201110.pdf', '1MA1_3H_msc_20210114.pdf'],
    ],
  },
  'November 2019': {
    host: 'PearsonLegacy',
    Foundation: [
      ['1MA1_1F_que_20200116.pdf', '1MA1_1F_msc_20200116.pdf'],
      ['1MA1_2F_que_20200116.pdf', '1MA1_2F_msc_20200116.pdf'],
      ['1MA1_3F_que_20200116.pdf', '1MA1_3F_msc_20200116.pdf'],
    ],
    Higher: [
      ['1MA1_1H_que_20200116.pdf', '1MA1_1H_msc_20200116.pdf'],
      ['1MA1_2H_que_20200116.pdf', '1MA1_2H_msc_20200116.pdf'],
      ['1MA1_3H_que_20200116.pdf', '1MA1_3H_msc_20200116.pdf'],
    ],
  },
}

function archivePaper(session: EdexcelSession, tier: Tier, number: number) {
  const id = number + tier[0]
  const year = session.slice(-4)
  const month = session.startsWith('June') ? 'June' : 'Nov'
  const files = novemberFiles[session]
  const base = 'https://pmt.physicsandmathstutor.com/download/Maths/GCSE/Past-Papers/Edexcel/Paper-' + id
  const file = (kind: 'QP' | 'MS') =>
    files
      ? hosts[files.host] + files[tier][number - 1][kind === 'QP' ? 0 : 1]
      : `${base}/${kind}/${month}%20${year}%20${kind}.pdf`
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
    source: files ? 'Pearson Edexcel' : pmt,
    paper: file('QP'),
    scheme: file('MS'),
    answer,
  }
}

export function edexcelPapers(session: EdexcelSession, tier: Tier) {
  const year = sharedJuneYear(session)
  return year
    ? examPapers('Pearson Edexcel', year, tier)
    : [1, 2, 3].map((number) => archivePaper(session, tier, number))
}
