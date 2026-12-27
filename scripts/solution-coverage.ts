import { examQuestions } from '../src/exam-draw.ts'
import { topicExercises } from '../src/topic-exercises.ts'
import { solutionFor } from '../src/worked.ts'
import { site } from '../src/sections.ts'

const pool = examQuestions()
const unmatched = pool.filter((q) => !solutionFor(q))
const errors: string[] = []
for (const row of [pool, topicExercises]) {
  const seen = new Set<string>()
  for (const q of row) {
    if (seen.has(q.id)) errors.push('Duplicate ' + q.id)
    seen.add(q.id)
  }
}
const outside = []
for (const entry of topicExercises) {
  const reference = pool.find((q) => q.id === entry.id ||
    (q.session === entry.session && q.paper.code === '1MA1/' + entry.paper && q.number === entry.number))
  if (!reference) outside.push(entry.id)
  else if (!solutionFor(reference, entry)) errors.push('Conflicting reference ' + entry.id)
}
if (errors.length) throw Error(errors.join('\n'))

if (process.argv.includes('--csv')) {
  console.log('id,series,tier,paper,question,grade,marks,topicCode,topic,paperPage,schemePage,practice,questionUrl,markScheme')
  for (const q of unmatched) {
    const fields = [q.id, q.session, q.tier, q.paper.code, q.number, q.grade, q.marks,
      q.topicCode, q.topic, q.paperPage, q.schemePage,
      site + 'random-exam-questions/?question=' + q.id, q.questionUrl, q.solutionUrl]
    console.log(fields.map((value) => '"' + String(value).replaceAll('"', '""') + '"').join(','))
  }
} else {
  console.log('Grade | Worked | Total | Missing')
  for (let grade = 1; grade <= 9; grade++) {
    const total = pool.filter((q) => q.grade === grade).length
    const missing = unmatched.filter((q) => q.grade === grade).length
    console.log([grade, total - missing, total, missing].join(' | '))
  }
  console.log('Overall', pool.length - unmatched.length, 'of', pool.length, 'worked,', unmatched.length, 'missing')
  console.log('Outside the random pool', outside.length, outside.join(', '))
  console.log('Run npm run --silent report:solutions -- --csv for the full missing list.')
}
