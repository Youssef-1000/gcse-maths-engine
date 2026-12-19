import { setTimeout as delay } from 'node:timers/promises'
import { edexcelPapers, edexcelSessions } from '../src/edexcel.ts'
import { pmt } from '../src/model-answers.ts'
import { boards, examPapers, years } from '../src/exam-papers.ts'

// Check public destinations without downloading exam materials or following login redirects.
const allowed = new Set([
  'cdn.sanity.io',
  'qualifications.pearson.com',
  'www.ocr.org.uk',
  'assets.mathsgenie.co.uk',
])

async function verify(url: string) {
  const { protocol, hostname } = new URL(url)
  if (protocol !== 'https:' || !allowed.has(hostname)) throw Error('Unrecognised exam host')
  const response = await fetch(url, {
    method: 'HEAD',
    redirect: 'manual',
    signal: AbortSignal.timeout(20000),
  })
  if (response.status === 429) throw Error('Rate limited')
  const type = response.headers.get('content-type')
  if (response.status !== 200 || !type?.toLowerCase().startsWith('application/pdf')) {
    throw Error(`HTTP ${response.status} ${type}`)
  }
}

await Promise.all(
  boards.map(async (board) => {
    let checked = 0
    let failures = 0
    for (const tier of ['Foundation', 'Higher'] as const) {
      const sessions =
        board === 'Pearson Edexcel'
          ? edexcelSessions.map((session) => ({ session, papers: edexcelPapers(session, tier) }))
          : years.map((year) => ({ session: 'June ' + year, papers: examPapers(board, year, tier) }))
      for (const { session, papers } of sessions) {
        for (const pair of papers) {
          // Physics & Maths Tutor files are checked against their own index.
          if (pair.source === pmt) continue
          for (const kind of ['paper', 'scheme'] as const) {
            try {
              await verify(pair[kind])
              checked++
            } catch (error) {
              process.exitCode = 1
              const message = (error as Error).message
              console.error(`::error::${board} ${session} ${pair.code} ${kind} – ${message}`)
              if (++failures >= 5 || message === 'Rate limited') return
            }
            await delay(350)
          }
        }
      }
    }
    console.log(`::notice::${board} – ${checked} PDF links verified`)
  }),
)
