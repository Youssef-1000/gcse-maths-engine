import type { Level } from '../engine/index.ts'
import { edexcelPapers } from './edexcel.ts'
import { examReferences } from './exam-references.ts'
import { gradeLevel, gcseByCode } from './maths-genie.ts'
import { questionTopics } from './question-topics.ts'

export function examQuestions() {
  return (Object.keys(examReferences) as (keyof typeof examReferences)[]).flatMap((session) =>
    (['Foundation', 'Higher'] as const).flatMap((tier) => {
      const documents = edexcelPapers(session, tier)
      return examReferences[session][tier].flatMap((references, i) => {
        const paper = documents[i]
        const tags = questionTopics[session][tier][i].split(' ')
        return references.map(([number, grade, marks, paperPage, schemePage]) => {
          const topicCode = tags[number - 1].split(',')[0]
          return {
            id: [session.replace(' ', '-'), paper.number + tier[0], number].join('-').toLowerCase(),
            session,
            tier,
            paper,
            number,
            grade,
            marks,
            paperPage,
            schemePage,
            topicCode,
            topic: gcseByCode.get(topicCode)?.title,
            questionUrl: paper.paper + '#page=' + paperPage,
            solutionUrl: paper.scheme + '#page=' + schemePage,
          }
        })
      })
    }),
  )
}

export type ExamQuestion = ReturnType<typeof examQuestions>[number]

// Pearson reused this calculator task across tiers. Keep both source links,
// but treat it as one task when changing grades or rerolling.
function task(q: ExamQuestion) {
  return q.id === 'november-2024-3h-7' ? 'november-2024-3f-23' : q.id
}

// Draw without replacement. At the start of a fresh cycle, avoid repeating
// the last question from the previous cycle.
export function drawQuestion(
  pool: ExamQuestion[],
  level: Level,
  grade: number,
  seen: ExamQuestion[] = [],
  random = Math.random,
  previous = seen.at(-1),
) {
  const eligible = pool.filter((q) => (grade ? q.grade === grade : gradeLevel(q.grade) === level))
  const used = new Set(seen.map(task))
  const available = eligible.filter((q) => !previous || task(q) !== task(previous))
  const unused = available.filter((q) => !used.has(task(q)))
  const choices = unused.length ? unused : available
  const current = choices[Math.floor(random() * choices.length)] ?? eligible[0]
  if (!current) throw Error('No questions for this grade')
  return { grade, current, seen: unused.length ? [...seen, current] : [current] }
}

// Keep an explicit grade exact. Within a level allow one grade either side,
// but never trade the assessed skill or paper tier for a looser text match.
export function similarQuestions(pool: ExamQuestion[], level: Level, draw: ReturnType<typeof drawQuestion>) {
  const { current, seen, grade } = draw
  const used = new Set(seen.map((q) => q.id))
  const candidates = pool.filter((q) =>
    q.id !== current.id && !used.has(q.id) && q.topicCode === current.topicCode &&
    q.tier === current.tier && Math.abs(q.grade - current.grade) <= 1 &&
    (grade ? q.grade === grade : gradeLevel(q.grade) === level))
  const exact = candidates.filter((q) => q.grade === current.grade)
  return exact.length ? exact : candidates
}
