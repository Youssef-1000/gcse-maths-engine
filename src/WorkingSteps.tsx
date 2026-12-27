import { ExamSketch } from './ExamSketch'
import type { Explanation } from './exercise-catalogue'

export function WorkingSteps({ id, solution }: { id: string; solution: Explanation }) {
  return (
    <>
      <ol>
        {solution.steps.map((step) => <li key={step}>{step}</li>)}
      </ol>
      <ExamSketch id={id} />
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
