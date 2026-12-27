import { useState } from 'preact/hooks'
import { BookOpen, Lightbulb, PencilLine, ChevronDown } from 'lucide-preact'
import { prerequisites } from './prerequisites'
import { gcseByCode } from './maths-genie'
import { topicHref } from './topic-links'
import { openTopic } from './topic-ui'
import type { Exercise } from './exercise-catalogue'
import { useWorking } from './use-working'
import { FinalAnswer, WorkingSteps } from './WorkingSteps'

// Use a question-specific prompt where the next step isn't obvious from the skill.
const prompts: Record<string, string> = {
  'june-2024-2h-20': 'After completing the square, look for the value of x that makes the squared part zero.',
  'june-2025-2h-21': 'Mark each root on a number line, then pick a test value from each interval to check the sign of the product.',
  'november-2023-3h-14': 'Halve the constant second difference to get the coefficient of n². Subtract that quadratic sequence from the original.',
  'june-2025-3h-17': 'List values that would make a denominator zero. Once you solve the equation, check your solution against that list.',
  'june-2024-3h-13': 'Would reversing the order give the same pair? Check whether your first count includes each pair twice.',
  'june-2025-3h-22': 'Rewrite the tangent as y = mx + c. The radius passes through (0, 0), so its equation has no constant term.',
  'november-2024-1h-15': 'Write X, M and N as position vectors. Subtract the starting vector from the ending vector for each displacement.',
  'november-2024-2h-22': 'Call the two counts 3k and 2k. After the first draw, reduce the total and the matching colour count by one.',
  'november-2024-3h-20': 'Substitute the linear equation into the quadratic. Keep both roots until you have matched each x to its y.',
  'june-2024-3f-19': 'Use x = 0 to locate the intercept. Check one negative and one positive x before drawing your line.',
  'june-2025-2f-28': 'Try opposite values of x. What does squaring them tell you about the symmetry of your graph?',
  'june-2023-1f-28': 'Pick two points for each line. The coordinates where the lines cross must satisfy both equations.',
  'june-2024-2h-13': 'Draw all four boundary lines. Test an interior point against each inequality before shading.',
  'june-2024-2h-22': 'Join the centre to the points of contact and to the external point. Can you spot two right-angled triangles?',
  'november-2024-3h-22': 'On a speed–time graph, find the area of each strip using its average speed.',
}

function Reveal({ solution, skill }: { solution?: Exercise; skill: string }) {
  const [hintCount, setHintCount] = useState(0)
  const [working, setWorking] = useState(false)
  const [answer, setAnswer] = useState(false)
  const { loaded, status } = useWorking(solution, working || hintCount > 1)
  const prompt = solution && (loaded?.hint ?? prompts[solution.id])
  const extra = solution && ('file' in solution ? solution.hasHint : solution.hint)
  const total = prompt || extra ? 2 : 1
  return (
    <div class="exam-help">
      <div class="help-actions">
        <button class="text-button" aria-expanded={hintCount > 0} aria-controls="exam-hints"
          onClick={() => setHintCount(hintCount === total ? 0 : hintCount + 1)}>
          <Lightbulb size={18} aria-hidden="true" />
          {hintCount === 0 ? 'Show hint' : hintCount < total ? 'Next hint' : 'Hide hints'}
        </button>
        {solution && (
          <button class="text-button" aria-expanded={working} aria-controls="exam-steps"
            onClick={() => setWorking(!working)}>
            <PencilLine size={18} aria-hidden="true" /> {working ? 'Hide working' : 'Show working'}
          </button>
        )}
      </div>
      <div id="exam-hints" aria-live="polite">
        {hintCount > 0 && <p><strong>Hint 1.</strong> {skill}</p>}
        {hintCount > 1 && prompt && <p><strong>Hint 2.</strong> {prompt}</p>}
      </div>
      {status}
      {solution && (
        <div id="exam-steps" class="exam-working" hidden={!working}>
          {working && loaded && (
            <>
              <small>Worked solution by SpawnPoint Maths</small>
              <WorkingSteps id={solution.id} solution={loaded} />
              <button class="text-button" aria-expanded={answer} aria-controls="exam-final"
                onClick={() => setAnswer(!answer)}>
                {answer ? 'Hide final answer' : 'Show final answer'} <ChevronDown size={17} aria-hidden="true" />
              </button>
              <div id="exam-final">{answer && <FinalAnswer answer={loaded.answer} />}</div>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export function ExamHelp({ code, solution }: { code: string; solution?: Exercise }) {
  const [skill, ...prior] = prerequisites[code]
  function revisionLink(topic: string) {
    return (
      <a href={topicHref(topic)} onClick={(event) => openTopic(event, 'Back to question')}>
        {gcseByCode.get(topic)!.title}
      </a>
    )
  }
  return (
    <>
      <Reveal solution={solution} skill={skill} />
      <div class="exam-revise">
        <BookOpen size={19} aria-hidden="true" />
        <div>
          Revise {revisionLink(code)}
          {prior.length > 0 && (
            <p>Need the basics? {prior.map((item, i) => (
              <span key={item}>{i > 0 && ' or '}{revisionLink(item)}</span>
            ))}</p>
          )}
        </div>
      </div>
    </>
  )
}
