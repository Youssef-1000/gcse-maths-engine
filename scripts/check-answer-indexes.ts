import { setTimeout as delay } from 'node:timers/promises'
import { boards, examPapers, years } from '../src/exam-papers.ts'
import { courses, internationalPapers, internationalYears } from '../src/igcse.ts'
import { edexcelSessions, edexcelPapers } from '../src/edexcel.ts'
import { genieIndex, pmtIndex, pmt } from '../src/model-answers.ts'

// Check link metadata only. No exam materials are downloaded or stored.
async function index(url: string) {
  const response = await fetch(url, { signal: AbortSignal.timeout(25000) })
  if (!response.ok) throw Error(`HTTP ${response.status} at ${url}`)
  const html = await response.text()
  const links = new Set<string>()
  for (const match of html.matchAll(/href\s*=\s*["']([^"'#]+)["']/gi)) {
    const href = new URL(match[1].replaceAll('&amp;', '&'), response.url)
    if (href.protocol === 'https:') links.add(href.href)
  }
  return links
}

const tiers = ['Foundation', 'Higher'] as const
const files = new Set<string>()
for (const board of boards) {
  for (const year of years) {
    for (const tier of tiers) {
      for (const { answer } of examPapers(board, year, tier)) {
        if (answer) files.add(answer.url)
      }
    }
  }
}
for (const session of edexcelSessions) {
  for (const tier of tiers) {
    for (const item of edexcelPapers(session, tier)) {
      if (item.answer) files.add(item.answer.url)
      // The paper checker covers the other hosts, including Pearson's November PDFs.
      if (item.source === pmt) {
        files.add(item.paper)
        files.add(item.scheme)
      }
    }
  }
}
for (const course of courses) {
  for (const year of internationalYears) {
    for (const tier of tiers) {
      for (const regional of [false, true]) {
        for (const { paper, scheme, answer } of internationalPapers(course, year, tier, regional)) {
          files.add(paper)
          files.add(scheme)
          if (answer) files.add(answer.url)
        }
      }
    }
  }
}

const listed = await index(genieIndex)
for (const url of await index(pmtIndex)) {
  if (url.startsWith(pmtIndex) && /\/(aqa|ocr|edexcel|edexcel-igcse-[ab])-paper-\d\/$/.test(url)) {
    for (const link of await index(url)) listed.add(link)
    await delay(300)
  }
}

// Retry a dropped connection once. Never retry a provider rejection or a rate limit.
async function pdfHeaders(url: string) {
  const request = () =>
    fetch(url, {
      method: 'HEAD',
      redirect: 'manual',
      signal: AbortSignal.timeout(20000),
    })
  try {
    return await request()
  } catch {
    await delay(1500)
    return request()
  }
}

let checked = 0
let failures = 0
for (const url of files) {
  try {
    if (!listed.has(url)) throw Error('Missing from provider index')
    const response = await pdfHeaders(url)
    const type = response.headers.get('content-type')
    if (response.status === 429) throw Error('Rate limited')
    if (response.status !== 200 || !type?.toLowerCase().startsWith('application/pdf')) {
      throw Error(`HTTP ${response.status} ${type}`)
    }
    checked++
  } catch (error) {
    const message = (error as Error).message
    console.error(`::error::${message} – ${decodeURIComponent(url)}`)
    process.exitCode = 1
    if (++failures >= 8 || message === 'Rate limited') break
  }
  await delay(300)
}
console.log(
  `::notice::Verified ${checked} of ${files.size} model answer, Edexcel archive and IGCSE PDF links`,
)
