import type { Course } from './igcse.ts'

export const boardNames = {
  edexcel: 'Edexcel GCSE',
  igcse: 'Edexcel iGCSE',
  aqa: 'AQA GCSE',
}
export type ExamBoard = keyof typeof boardNames

type Paper = { date: string; session: 'Morning' | 'Afternoon'; duration: string; type?: string }
type Series = { name: string; source: string; papers: Paper[] }

const pearson = 'https://qualifications.pearson.com/content/dam/pdf/Support/'
const gcse = pearson + 'Examination-timetables-for-UK-Edexcel-GCSE/'
const international = pearson + 'Examination-timetables-for-Edexcel-International-GCSE/'
const aqa = 'https://www.aqa.org.uk/files/'

// Final UK timetables. Foundation and Higher sit each paper on the same day.
// Keep the sources separate even when two boards have the same dates.
function gcsePapers(...dates: [string, string, string]): Paper[] {
  return dates.map((date, i) => ({
    date, session: 'Morning', duration: '1h 30m', type: i === 0 ? 'Non-calculator' : 'Calculator',
  }))
}

function mathsA(...dates: [string, string]): Paper[] {
  return dates.map((date) => ({ date, session: 'Morning', duration: '2h' }))
}

const schedules: Record<string, Series[]> = {
  '1MA1': [
    {
      name: 'Summer 2027',
      source: gcse + 'gcse-summer-2027final.pdf',
      papers: gcsePapers('2027-05-14', '2027-05-27', '2027-06-14'),
    },
    {
      name: 'November 2027',
      source: gcse + 'gcse-november2027-final.pdf',
      papers: gcsePapers('2027-11-03', '2027-11-05', '2027-11-09'),
    },
  ],
  '8300': [
    {
      name: 'Summer 2027',
      source: aqa + '449f89fe-eb10-43c4-9f7f-d94906b16007/7e84a1d0831354cf3946b90ad0ce80bc06741ef0.pdf',
      papers: gcsePapers('2027-05-14', '2027-05-27', '2027-06-14'),
    },
    {
      name: 'November 2027',
      source: aqa + '4509568d-effc-4965-99a1-c6b1ddda2c5a/7bc25e7d3590e4b06421770fbeadb9eb57593f91.pdf',
      papers: gcsePapers('2027-11-03', '2027-11-05', '2027-11-09'),
    },
  ],
  '4MA1': [
    {
      name: 'Summer 2027',
      source: international + 'int-gcse-summer-2027-final.pdf',
      papers: mathsA('2027-05-14', '2027-05-27'),
    },
    {
      name: 'November 2027',
      source: international + 'intgcse-november2027-final.pdf',
      papers: mathsA('2027-11-03', '2027-11-05'),
    },
  ],
  '4MB1': [
    {
      name: 'Summer 2027',
      source: international + 'int-gcse-summer-2027-final.pdf',
      papers: [
        { date: '2027-06-07', session: 'Afternoon', duration: '1h 30m' },
        { date: '2027-06-14', session: 'Morning', duration: '2h 30m' },
      ],
    },
    {
      name: 'November 2027',
      source: international + 'intgcse-november2027-final.pdf',
      papers: [
        { date: '2027-10-29', session: 'Morning', duration: '1h 30m' },
        { date: '2027-11-10', session: 'Morning', duration: '2h 30m' },
      ],
    },
  ],
}

const london = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London', day: '2-digit', month: '2-digit', year: 'numeric',
})

export function ukDate(now: Date) {
  const [day, month, year] = london.format(now).split('/')
  return `${year}-${month}-${day}`
}

export function nextExam(board: ExamBoard, course: Course, today: string) {
  const code = board === 'igcse' ? (course === 'Maths A' ? '4MA1' : '4MB1') : board === 'aqa' ? '8300' : '1MA1'
  for (const series of schedules[code]) {
    const next = series.papers.findIndex(({ date }) => date >= today)
    if (next < 0) continue
    // ISO calendar dates as UTC midnights avoid losing a day at clock changes.
    const days = (Date.parse(series.papers[next].date) - Date.parse(today)) / 86_400_000
    return { ...series, code, next, days }
  }
}
