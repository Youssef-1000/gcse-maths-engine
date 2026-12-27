import { edexcelSessions, edexcelPapers } from '../src/edexcel.ts'
import { boards, years, examPapers } from '../src/exam-papers.ts'
import { internationalYears, internationalPapers } from '../src/igcse.ts'
import { dailyLinks, monthLengths } from '../src/corbett-calendar.ts'
import { archive } from '../src/boundary-data.ts'
import { nextExam, type ExamBoard } from '../src/timetables.ts'
import { genieTopics } from '../src/maths-genie.ts'
import { igcseTopics } from '../src/igcse-topics.ts'
import { resources } from '../src/resources.ts'
import { spicyQuestions } from '../src/spicy-questions.ts'
import { genieIndex, pmtIndex } from '../src/model-answers.ts'
import { diagnostic, challenges } from '../engine/index.ts'

// Count canonical destinations, not repeated rows, PDF fragments or generated exercises.
const tiers = ['Foundation', 'Higher'] as const
const gcse = boards.flatMap((board) => tiers.flatMap((tier) =>
  board === 'Pearson Edexcel'
    ? edexcelSessions.flatMap((session) => edexcelPapers(session, tier))
    : years.flatMap((year) => examPapers(board, year, tier))))
const international = internationalYears.flatMap((year) => tiers.flatMap((tier) =>
  [false, true].flatMap((regional) => internationalPapers(year, tier, regional))))
const papers = [...gcse, ...international]
const topics = [...genieTopics, ...igcseTopics]
const links = new Set<string>()
const hosts = new Map<string, number>()
function add(url?: string) {
  if (!url) return
  const { href, hostname } = new URL(url.split('#')[0])
  if (links.has(href)) return
  links.add(href)
  hosts.set(hostname, (hosts.get(hostname) ?? 0) + 1)
}
for (const entry of resources) add(entry.url)
add(genieIndex)
add(pmtIndex)
for (const { paper, scheme, answer } of papers) {
  add(paper)
  add(scheme)
  add(answer?.url)
}
for (const t of topics) {
  add(t.lesson)
  for (const b of t.booklets) {
    add(b.questions)
    add(b.solutions)
  }
}
for (const q of spicyQuestions) {
  add(q.question)
  add(q.solution)
}
for (const [m, days] of monthLengths.entries()) {
  for (let d = 1; d <= days; d++) {
    for (const level of [0, 1, 2, 3] as const) {
      const pair = dailyLinks(level, m + 1, d)
      add(pair.worksheet)
      add(pair.solutions)
    }
  }
}
for (const board of Object.keys(archive) as ExamBoard[]) {
  for (const series of archive[board]) add(series.source)
  for (let exam = nextExam(board, '2000-01-01'); exam; ) {
    add(exam.source)
    const day = Date.parse(exam.papers.at(-1)!.date) + 86_400_000
    exam = nextExam(board, new Date(day).toISOString().slice(0, 10))
  }
}
console.log({
  gcsePapers: gcse.length, internationalPapers: international.length,
  papers: new Set(papers.map((p) => p.paper)).size,
  schemes: new Set(papers.map((p) => p.scheme)).size,
  modelAnswers: papers.filter((p) => p.answer).length,
  topics: topics.length, booklets: topics.flatMap((t) => t.booklets).length,
  diagnostic: diagnostic.length, engineChallenges: challenges.flat().length,
  spicy: spicyQuestions.length, registry: resources.length, destinations: links.size,
  byHost: Object.fromEntries(hosts),
})
