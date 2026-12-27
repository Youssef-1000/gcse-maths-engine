import { href } from './sections'
import { topicHref } from './topic-links'
import { useRef, useState, useEffect } from 'preact/hooks'
import { ArrowRight, ChevronRight, RotateCcw } from 'lucide-preact'
import {
  diagnostic as questions,
  bands,
  isCorrect,
  isNumberAnswer,
  recommend,
  type Question,
} from '../engine/index.ts'
import { catalog } from './catalog'
import { internationalFor } from './igcse-topics'
import { levels } from './levels'
import { Solution } from './Learning'
import type { Study } from './state'

type Response = { value: string; correct: boolean }

export function Diagnostic({ study }: { study: Study }) {
  const [answers, setAnswers] = useState<Response[]>([])
  const [value, setValue] = useState('')
  const [invalid, setInvalid] = useState(false)
  const answer = useRef<HTMLInputElement>(null)
  const result = useRef<HTMLHeadingElement>(null)
  const index = answers.length
  const q = questions[index]
  useEffect(() => {
    if (!q) {
      result.current?.focus()
      window.scrollTo(0, 0)
    } else if (index > 0) answer.current?.focus()
  }, [index, q])

  function submit(value: string) {
    setInvalid(false)
    setAnswers([...answers, { value, correct: isCorrect(q.answer, value) }])
    setValue('')
  }

  if (!q)
    return (
      <div class="narrow">
        <h1 ref={result} tabIndex={-1}>
          Your starting point
        </h1>
        <Results study={study} answers={answers} retry={() => setAnswers([])} />
      </div>
    )

  return (
    <div class="narrow quiz">
      <h1>Find your level</h1>
      <p>
        Start with the questions you know. Skip any you’re unsure about. This short check suggests a
        starting point and cannot predict your GCSE grade.
      </p>
      <section class="panel">
        <div class="row">
          <strong>
            Question {index + 1} of {questions.length}
          </strong>
          <span>{catalog[q.topic].category}</span>
        </div>
        <progress aria-label="Questions complete" value={index} max={questions.length} />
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
              aria-describedby="prompt hint"
            />
            <button class="button" type="submit">
              {index + 1 === questions.length ? 'See results' : 'Next question'}
            </button>
            <button type="button" class="text-button" onClick={() => submit('')}>
              Skip
            </button>
          </div>
          {invalid && (
            <p role="alert">
              Use a number like 12, −1.5 or 2/3. The bottom of a fraction cannot be zero.
            </p>
          )}
        </form>
      </section>
    </div>
  )
}

function Results({ study, retry, answers }: { study: Study; retry: () => void; answers: Response[] }) {
  const score = answers.filter((r) => r.correct).length
  const skipped = answers.filter((r) => !r.value).length
  const suggested = recommend(score)
  const first = questions.find((_, i) => !answers[i].correct)
  // Opening a resource should never silently change a previously chosen level.
  function explore() {
    if (!study.chosen) study.suggest(suggested)
  }
  function reviewLink(q: Question) {
    const code = catalog[q.topic].codes[q.level]
    if (study.board !== 'igcse') return topicHref(code)
    // Successive percentage changes and changing ratios have no standalone iGCSE row.
    const skill = code === '6.4' ? '4.1' : code === '5.1' ? '3.5' : code
    const match = internationalFor(skill)
    return match ? topicHref(match.code) : href('topics')
  }
  const skillName = (q: Question) => catalog[q.topic].skills[q.level]
  const skills = (correct: boolean) =>
    questions.filter((_, i) => !!answers[i].value && answers[i].correct === correct).map(skillName)
  return (
    <>
      <p>
        {score} correct · {questions.length - skipped - score} incorrect · {skipped} skipped
      </p>
      <div class={`panel recommendation tone${suggested}`}>
        <h2>Try {levels[suggested].name}</h2>
        <p>
          {skipped === questions.length
            ? 'With no answers yet, start with the basics and see how they feel.'
            : `You answered ${score} of ${questions.length} correctly. The ${levels[suggested].name} starting range is ${bands[suggested]} correct.`}{' '}
          {levels[suggested].focus}
        </p>
        <p>
          Each correct answer earns one point. Skips earn no points. This short check can’t predict your
          GCSE grade.
        </p>
        <div class="buttons">
          <a class="button" href={href('dashboard')} onClick={() => study.select(suggested)}>
            Start {levels[suggested].name} <ArrowRight size={18} />
          </a>
          <a class="text-button" href={href('home')}>
            Choose another level
          </a>
        </div>
      </div>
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
            href={reviewLink(first)}
            onClick={explore}
          >
            Review {skillName(first)} on Maths Genie <ChevronRight size={17} />
          </a>
        ) : (
          <a class="text-button" href={href('topics')} onClick={explore}>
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
            <a class="text-button" href={reviewLink(q)} onClick={explore}>
              Practise on Maths Genie <ChevronRight size={17} />
            </a>
          </details>
        ))}
      </section>
      <div class="buttons">
        <button class="button" onClick={retry}>
          <RotateCcw size={18} />
          Retake diagnostic
        </button>
        <a class="text-button" href={href('dashboard')}>
          Back to dashboard
        </a>
      </div>
    </>
  )
}
