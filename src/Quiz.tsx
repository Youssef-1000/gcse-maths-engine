import { useRef, useState, useEffect } from 'preact/hooks'
import { ArrowRight, CheckCircle, ChevronRight, Lightbulb, RotateCcw } from 'lucide-preact'
import { bands, isCorrect, isNumberAnswer, recommend, type Question } from '../engine/index.ts'
import { catalog } from './catalog'
import { levels } from './levels'
import { Solution } from './Learning'
import type { Study } from './state'

type Response = { value: string; correct: boolean }
type Props = {
  study: Study
  questions: Question[]
  diagnostic?: boolean
  title: string
  retry: () => void
}

export function Quiz(props: Props) {
  const { study, questions, diagnostic, title } = props
  const [answers, setAnswers] = useState<Response[]>([])
  const [value, setValue] = useState('')
  const [invalid, setInvalid] = useState(false)
  const [checked, setChecked] = useState<Response>()
  const answer = useRef<HTMLInputElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const result = useRef<HTMLHeadingElement>(null)
  const index = answers.length
  const q = questions[index]
  useEffect(() => {
    if (!q) {
      result.current?.focus()
      window.scrollTo(0, 0)
    } else if (checked) next.current?.focus()
    else if (index > 0) answer.current?.focus()
  }, [index, checked, q])

  function advance(response: Response) {
    setInvalid(false)
    setAnswers([...answers, response])
    setValue('')
    setChecked(undefined)
  }
  function submit(value: string) {
    if (checked) return
    const response = { value, correct: isCorrect(q.answer, value) }
    if (diagnostic) return advance(response)
    setInvalid(false)
    setChecked(response)
    if (value) study.record(response.correct)
  }

  if (!q)
    return (
      <div class="narrow">
        <h1 ref={result} tabIndex={-1}>
          {diagnostic ? 'Your starting point' : 'Practice complete'}
        </h1>
        <Results {...props} answers={answers} />
      </div>
    )

  return (
    <div class="narrow quiz">
      <h1>{title}</h1>
      {diagnostic && (
        <p>
          Start with the questions you know. Skip any you’re unsure about. This is a guide, not a GCSE
          grade prediction.
        </p>
      )}
      <section class="panel">
        <div class="row">
          <strong>
            Question {index + 1} of {questions.length}
          </strong>
          <span>{catalog[q.topic].category}</span>
        </div>
        <progress
          aria-label="Questions complete"
          value={index + Number(!!checked)}
          max={questions.length}
        />
        <h2 id="prompt" class="question" aria-live="polite">
          {q.prompt}
        </h2>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const text = value.trim()
            if (!isNumberAnswer(text)) {
              setInvalid(true)
              answer.current?.focus()
            } else submit(text)
          }}
        >
          <label for="answer">Your answer{q.unit && ' (' + q.unit + ')'}</label>
          <p id="hint">Enter an exact number or fraction, such as 3/4. Leave out units.</p>
          <div class="buttons">
            <input
              id="answer"
              ref={answer}
              required
              aria-invalid={invalid}
              type="text"
              autoComplete="off"
              spellcheck={false}
              maxLength={40}
              value={value}
              onInput={(e) => {
                setValue(e.currentTarget.value)
                setInvalid(false)
              }}
              disabled={!!checked}
              aria-describedby="prompt hint"
            />
            {!checked && (
              <>
                <button class="button" type="submit">
                  {diagnostic
                    ? index + 1 === questions.length
                      ? 'See results'
                      : 'Next question'
                    : 'Check answer'}
                </button>
                <button type="button" class="text-button" onClick={() => submit('')}>
                  {diagnostic ? 'Skip' : 'Show solution'}
                </button>
              </>
            )}
          </div>
          {invalid && !checked && (
            <p role="alert">
              Use a number like 12, −1.5 or 2/3. The bottom of a fraction cannot be zero.
            </p>
          )}
        </form>
        {checked && (
          <div class="feedback">
            <h3 aria-live="polite">
              {checked.correct ? (
                <>
                  <CheckCircle />
                  That’s right!
                </>
              ) : (
                <>
                  <Lightbulb />
                  {checked.value ? 'Not quite. Here’s how.' : 'Worked solution'}
                </>
              )}
            </h3>
            <Solution q={q} />
            <button class="button" ref={next} onClick={() => advance(checked)}>
              {index + 1 === questions.length ? 'See results' : 'Next question'}
              <ArrowRight size={19} />
            </button>
          </div>
        )}
      </section>
    </div>
  )
}

function Results({ study, questions, diagnostic, retry, answers }: Props & { answers: Response[] }) {
  const score = answers.filter((r) => r.correct).length
  const skipped = answers.filter((r) => !r.value).length
  const suggested = diagnostic ? recommend(score) : study.level
  const first = questions.find((_, i) => !answers[i].correct)
  const skillName = (q: Question) => catalog[q.topic].skills[q.level]
  const skills = (correct: boolean) =>
    questions.filter((_, i) => !!answers[i].value && answers[i].correct === correct).map(skillName)
  return (
    <>
      <p>
        {score} correct · {questions.length - skipped - score} incorrect · {skipped} skipped
      </p>
      {!diagnostic && study.progress.attempted > 0 && (
        <p>
          {levels[study.level].name} total · {study.progress.correct} correct from{' '}
          {study.progress.attempted} attempts
        </p>
      )}
      {diagnostic && (
        <div class={`panel recommendation tone${suggested}`}>
          <h2>Try {levels[suggested].name}</h2>
          <p>
            {skipped === questions.length
              ? 'With no answers yet, start with the basics and see how they feel.'
              : `You answered ${score} of 12 correctly. The ${levels[suggested].name} starting range is ${bands[suggested]} correct.`}{' '}
            {levels[suggested].focus}
          </p>
          <p>
            Each correct answer earns one point. Skips earn no points. This short check can’t predict
            your GCSE grade.
          </p>
          <div class="buttons">
            <a class="button" href="#dashboard" onClick={() => study.select(suggested)}>
              Start {levels[suggested].name} <ArrowRight size={18} />
            </a>
            <a class="text-button" href="#home">
              Choose another level
            </a>
          </div>
        </div>
      )}
      <section class="panel">
        <h2>What to try next</h2>
        {score > 0 && (
          <p>
            <strong>Strengths today</strong> · {[...new Set(skills(true))].join(', ')}
          </p>
        )}
        {!!skills(false).length && (
          <p>
            <strong>Worth revisiting</strong> · {[...new Set(skills(false))].join(', ')}
          </p>
        )}
        {first ? (
          <a
            class="text-button"
            href={'#topic/' + first.topic}
            onClick={() => study.select(first.level)}
          >
            Review {skillName(first)} at {levels[first.level].name} <ChevronRight size={17} />
          </a>
        ) : (
          <a class="text-button" href="#topics" onClick={() => study.select(suggested)}>
            Explore more topics <ArrowRight size={18} />
          </a>
        )}
      </section>
      <section class="panel review">
        <h2>Review answers</h2>
        {questions.map((q, i) => (
          <details key={i}>
            <summary>
              {i + 1}. {skillName(q)} ·{' '}
              {answers[i].correct ? 'Correct' : answers[i].value ? 'Incorrect' : 'Skipped'}
            </summary>
            <p class="question">{q.prompt}</p>
            {answers[i].value && <p>Your answer: {answers[i].value}</p>}
            <Solution q={q} />
            <a class="text-button" href={'#topic/' + q.topic} onClick={() => study.select(q.level)}>
              Revise at {levels[q.level].name} <ChevronRight size={17} />
            </a>
          </details>
        ))}
      </section>
      <div class="buttons">
        <button class="button" onClick={retry}>
          <RotateCcw size={18} />
          {diagnostic ? 'Retake diagnostic' : 'Practise again'}
        </button>
        <a class="text-button" href="#dashboard">
          Back to dashboard
        </a>
      </div>
    </>
  )
}
