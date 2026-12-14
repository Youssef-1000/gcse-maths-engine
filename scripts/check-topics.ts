import { setTimeout as delay } from 'node:timers/promises'
import { genieTopics } from '../src/maths-genie.ts'

// Compare each booklet to the directory's exam and solutions columns. Other
// columns can contain video links and separate practice worksheets.
function label(cell: string) {
  return cell
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim()
}

function pdfLinks(cell: string) {
  return Array.from(cell.matchAll(/href\s*=\s*["']([^"']+\.pdf)["']/gi), (m) => m[1])
}

export function checkTopics(html: string) {
  const seen = new Set<string>()
  const issues: string[] = []
  const lessons = new Map<string, string>()
  for (const [row] of html.matchAll(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi)) {
    const cells = Array.from(row.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi), (m) => m[1])
    if (cells.length < 3) continue
    const code = label(cells[0])
    if (!/^\d+\.\d+$/.test(code)) continue
    const name = label(cells[1])
    // Some cells have omitted closing tags. Compare all non-worksheet
    // destinations in source order, including rows with multiple booklets.
    const links = pdfLinks(row).filter((path) => !path.endsWith('-ws.pdf'))
    const questions = links.slice(0, links.length / 2)
    const solutions = links.slice(links.length / 2)
    const topic = genieTopics.find((t) => t.code === code)
    if (topic?.lesson) {
      const href = row.match(/href\s*=\s*["']([^"']+)["']/i)?.[1]
      if (!href || new URL(href, topic.lesson).href !== topic.lesson)
        issues.push(`review ${code} lesson`)
      lessons.set(name, topic.lesson)
    }
    if (
      seen.has(code) ||
      !topic ||
      topic.title !== name ||
      topic.booklets.length !== questions.length ||
      topic.booklets.length !== solutions.length ||
      topic.booklets.some(
        (book, i) => book.questions !== questions[i] || book.solutions !== solutions[i],
      )
    ) {
      issues.push(`${code} ${name} (${questions.length} exam booklets, ${solutions.length} solutions)`)
    }
    seen.add(code)
  }
  for (const { code } of genieTopics) if (!seen.has(code)) issues.push(`missing ${code}`)
  if (issues.length) throw Error('Review Maths Genie directory changes – ' + issues.join(', '))
  return lessons
}

// Check headers only, at a limited rate. Never download a booklet.
export async function checkBooklets() {
  const links = genieTopics.flatMap((t) => t.booklets.flatMap((b) => [b.questions, b.solutions]))
  const failures: string[] = []
  for (const url of links) {
    if (!/^https:\/\/old-asset\.mathsgenie\.co\.uk\/[\w/-]+\.pdf$/.test(url)) throw Error(url)
    const response = await fetch(url, {
      method: 'HEAD',
      redirect: 'manual',
      signal: AbortSignal.timeout(15000),
    })
    if (response.status === 429) throw Error('Maths Genie rate limit reached. Check again later.')
    if (
      response.status !== 200 ||
      !response.headers.get('content-type')?.startsWith('application/pdf')
    ) {
      failures.push(`${url} (${response.status} ${response.headers.get('content-type')})`)
      if (failures.length === 5) break
    }
    await delay(250)
  }
  if (failures.length) throw Error('Review booklet links – ' + failures.join(', '))
  return links.length
}
