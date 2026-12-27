import { edexcelPapers } from './edexcel.ts'
import type { TopicExercise } from './topic-exercises.ts'

export function questionSource(q: Pick<TopicExercise, 'session' | 'tier' | 'paper' | 'firstPage'>) {
  const { paper } = edexcelPapers(q.session, q.tier)[Number(q.paper[0]) - 1]
  return paper + '#page=' + q.firstPage + '&view=Fit'
}
