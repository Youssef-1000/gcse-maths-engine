import type { ExamQuestion } from './exam-draw.ts'
import { topicExercises, type TopicExercise } from './topic-exercises.ts'

const byId = new Map(topicExercises.map((entry) => [entry.id, entry]))

// Fail closed if a future correction changes a reference on only one side.
export function solutionFor(q: ExamQuestion, entry: TopicExercise | undefined = byId.get(q.id)) {
  if (entry && entry.id === q.id && entry.session === q.session &&
      entry.tier === q.tier && q.paper.code === '1MA1/' + entry.paper &&
      q.paper.number === Number(entry.paper[0]) && entry.number === q.number &&
      entry.firstPage === q.paperPage && entry.topic === q.topicCode)
    return entry
}
