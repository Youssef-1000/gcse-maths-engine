import type { Level } from '../engine/index.ts'
import { edexcelPapers } from './edexcel.ts'
import { examReferences } from './exam-references.ts'
import { gradeLevel, genieTopics } from './maths-genie.ts'
import { questionTopics } from './question-topics.ts'

const titles = new Map(genieTopics.map(({ code, title }) => [code, title]))

export function examQuestions() {
  return (Object.keys(examReferences) as (keyof typeof examReferences)[]).flatMap((session) =>
    (['Foundation', 'Higher'] as const).flatMap((tier) => {
      const documents = edexcelPapers(session, tier)
      return examReferences[session][tier].flatMap((references, i) => {
        const paper = documents[i]
        const tags = questionTopics[session][tier][i].split(' ')
        return references.map(([number, grade, marks, paperPage, schemePage]) => ({
          id: [session.replace(' ', '-'), paper.number + tier[0], number].join('-').toLowerCase(),
          session,
          tier,
          paper,
          number,
          grade,
          marks,
          paperPage,
          schemePage,
          topic: titles.get(tags[number - 1].split(',')[0]),
          questionUrl: paper.paper + '#page=' + paperPage,
          solutionUrl: paper.scheme + '#page=' + schemePage,
        }))
      })
    }),
  )
}

type ExamQuestion = ReturnType<typeof examQuestions>[number]

// Draw without replacement. At the start of a fresh cycle, avoid repeating
// the last question from the previous cycle.
export function drawQuestion(
  pool: ExamQuestion[],
  level: Level,
  grade: number,
  seen: ExamQuestion[] = [],
  random = Math.random,
) {
  const eligible = pool.filter((q) => (grade ? q.grade === grade : gradeLevel(q.grade) === level))
  const unused = eligible.filter((q) => !seen.includes(q))
  const choices = unused.length ? unused : eligible.filter((q) => q !== seen.at(-1))
  const current = choices[Math.floor(random() * choices.length)] ?? eligible[0]
  if (!current) throw Error('No questions for this grade')
  return { grade, current, seen: unused.length ? [...seen, current] : [current] }
}
