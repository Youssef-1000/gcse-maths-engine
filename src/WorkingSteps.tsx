import { ExamSketch } from './ExamSketch'
import type { TopicExercise } from './topic-exercises'

export function WorkingSteps({ solution }: { solution: TopicExercise }) {
  return (
    <>
      <ol>
        {solution.steps.map((step) => <li key={step}>{step}</li>)}
      </ol>
      <ExamSketch id={solution.id} />
    </>
  )
}

export function FinalAnswer({ answer }: { answer: string }) {
  return (
    <div class="exam-answer">
      <small>Answer</small>
      <strong>{answer}</strong>
    </div>
  )
}
