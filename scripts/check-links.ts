import { igcseTopics } from '../src/igcse-topics.ts'
import { setTimeout as delay } from 'node:timers/promises'
import { checkSpicy, checkSpicyDestinations } from './check-spicy.ts'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { dailyLinks, monthLengths } from '../src/corbett-calendar.ts'
import { checkBooklets, checkTopics } from './check-topics.ts'
import { registry } from '../src/resources.ts'

const curl = promisify(execFile)
// Keep each result visible in the pull request checks, even without access to log archives.
function report(success: boolean, message: string) {
  const line = message.replaceAll('%', '%25').replace(/[\r\n]/g, ' ')
  if (process.env.GITHUB_ACTIONS) console.log(`::${success ? 'notice' : 'error'}::${line}`)
  else console.log(message)
}

// These two indexes are already checked by check-answer-indexes.ts with Node fetch.
// Use the same client and verify their HTML titles here as well.
async function checkIndex(url: string, expected: RegExp) {
  const response = await fetch(url, { signal: AbortSignal.timeout(25000) })
  const html = await response.text()
  const title = html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1].trim() ?? ''
  if (response.status !== 200 || response.url !== url ||
      !response.headers.get('content-type')?.startsWith('text/html') || !expected.test(title))
    throw Error(`Unexpected response ${response.status} at ${response.url} – ${title.slice(0, 100)}`)
  return { html, title }
}

async function checkPage(destination: string, expectedTitle: RegExp) {
  const { stdout } = await curl(
    'curl',
    [
      '--silent',
      '--show-error',
      '--location',
      '--max-redirs',
      '3',
      '--proto',
      '=https',
      '--max-time',
      '25',
      '--compressed',
      '--write-out',
      '\\n%{response_code} %{url_effective} %{content_type}',
      destination,
    ],
    { maxBuffer: 5_000_000 },
  )
  const [status, url, type] = stdout.slice(stdout.lastIndexOf('\n') + 1).split(' ')
  const title = stdout.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1].trim() ?? ''
  if (
    status !== '200' ||
    url !== destination ||
    !type.startsWith('text/html') ||
    !expectedTitle.test(title)
  ) {
    throw Error(`Unexpected response ${status} at ${url.split('?')[0]} – ${title.slice(0, 100)}`)
  }
  return { html: stdout, title }
}

// Check the provider's link indexes without downloading any worksheets or solutions.
function destinations(html: string) {
  return new Set(Array.from(html.matchAll(/href="([^"]+)"/gi), (match) => match[1]))
}

async function checkCalendar(html: string) {
  const worksheets = destinations(html)
  const answerPages = [...worksheets].filter((url) =>
    /^https:\/\/corbettmaths\.com\/\d{4}\/\d{2}\/\d{2}\/[a-z]+-answers\/$/.test(url),
  )
  for (const [index, lastDay] of monthLengths.entries()) {
    const month = new Date(2024, index, 1).toLocaleString('en-GB', { month: 'long' })
    const url = answerPages.find((link) => link.endsWith(`/${month.toLowerCase()}-answers/`))
    if (!url) throw Error(`Missing Corbettmaths answer index for ${month}`)
    const answers = await checkPage(url, /Answers.*Corbettmaths/i)
    const solutions = destinations(answers.html)
    for (let day = 1; day <= lastDay; day++) {
      for (const level of [0, 1, 2, 3] as const) {
        const links = dailyLinks(level, index + 1, day)
        for (const [list, link] of [
          [worksheets, links.worksheet],
          [solutions, links.solutions],
        ] as const) {
          if (!list.has(link)) throw Error(`Missing link for ${day} ${month} at level ${level}: ${link}`)
        }
      }
    }
  }
}

for (const resource of registry) {
  try {
    const check = resource.type === 'paper-index' ? checkIndex : checkPage
    const { html, title } = await check(resource.url, resource.expectedTitle)
    if (resource.type === 'challenge') {
      checkSpicy(html)
      if (process.argv.includes('--booklets') || process.argv.includes('--spicy')) {
        await checkSpicyDestinations()
        report(true, 'PASS 1st Class Maths numbered question PDFs and video titles')
      }
    }
    if (resource.type === 'international-booklets') {
      for (const { title, booklets } of igcseTopics) {
        const { questions, solutions } = booklets[0]
        if (!html.includes('href="' + new URL(questions).pathname + '"'))
          throw Error('Review iGCSE booklet for ' + title)
        if (!process.argv.includes('--booklets')) continue
        for (const [url, kind] of [[questions, 'Exam Booklet'], [solutions, 'Solutions']]) {
          await delay(300)
          const page = await checkPage(url, /Edexcel IGCSE Maths/)
          if (!page.title.startsWith(title + ' - Edexcel IGCSE Maths ' + kind))
            throw Error('Review iGCSE ' + kind + ' for ' + title)
        }
      }
    }
    if (resource.type === 'booklets') {
      const lessons = checkTopics(html)
      for (const [name, url] of lessons) {
        const lesson = await checkPage(url, /Maths Genie/i)
        const files = [...destinations(lesson.html)].filter((link) => link.endsWith('.pdf'))
        if (files.length) throw Error(`Review new booklet links for ${name}`)
      }
      if (process.argv.includes('--booklets')) {
        report(true, `PASS Maths Genie / ${await checkBooklets()} direct PDF links`)
      }
    }
    if (resource.type === 'daily' && process.argv.includes('--calendar')) await checkCalendar(html)
    report(true, `PASS ${resource.provider} / ${resource.title} – ${title.slice(0, 100)}`)
  } catch (error) {
    report(false, `FAIL ${resource.provider} / ${resource.title} – ${(error as Error).message}`)
    process.exitCode = 1
  }
}
