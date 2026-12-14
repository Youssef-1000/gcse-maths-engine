import { useState } from 'preact/hooks'
import { ArrowRight } from 'lucide-preact'
import {
  challenges,
  daily,
  diagnostic,
  generate,
  topics,
  type Question,
  type Topic,
} from '../engine/index.ts'
import { levels } from './levels'
import { catalog } from './catalog'
import { resources } from './resources'
import { External } from './Learning'
import { Quiz } from './Quiz'
import type { Study } from './state'

function today() {
  const now = new Date()
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-')
}

function seed() {
  return crypto.getRandomValues(new Uint32Array(1))[0]
}

export function Practice({ study, mode, topic }: { study: Study; mode: string; topic?: Topic }) {
  const { level } = study
  const [date, setDate] = useState(today)
  const [count, setCount] = useState(10)
  const [selected, setSelected] = useState<Topic[]>([...topics])
  const [session, setSession] = useState(0)
  const [questions, setQuestions] = useState<Question[] | undefined>(() => {
    if (mode === 'diagnostic') return diagnostic
    if (mode === 'challenge') return challenges[level]
    if (mode === 'drill' && topic) return generate([topic], level, 5, seed())
  })
  const title =
    mode === 'diagnostic'
      ? 'Find your level'
      : mode === 'daily'
        ? 'Daily warm-up'
        : mode === 'challenge'
          ? 'Challenge yourself'
          : topic
            ? catalog[topic].skills[level]
            : 'Custom practice'

  if (questions)
    return (
      <Quiz
        key={session}
        questions={questions}
        title={title}
        diagnostic={mode === 'diagnostic'}
        challenge={mode === 'challenge'}
        study={study}
        retry={() => {
          setSession(session + 1)
          if (mode === 'daily' || mode === 'practice') setQuestions(undefined)
          if (mode === 'drill' && topic) setQuestions(generate([topic], level, 5, seed()))
          window.scrollTo(0, 0)
        }}
      />
    )

  if (mode === 'daily')
    return (
      <div class="narrow">
        <h1>Daily warm-up</h1>
        <p>Five original questions at {levels[level].name}. Come back tomorrow for a new mix.</p>
        <form
          class="panel"
          onSubmit={(e) => {
            e.preventDefault()
            setQuestions(daily(level, date))
          }}
        >
          <label>
            Choose a date
            <input
              type="date"
              required
              min="2000-01-01"
              max="2099-12-31"
              value={date}
              onInput={(e) => setDate(e.currentTarget.value)}
            />
          </label>
          <button class="button">
            Start warm-up <ArrowRight size={18} />
          </button>
        </form>
        {resources
          .filter((r) => r.type === 'daily')
          .map((resource) => (
            <div key={resource.url} class="panel">
              <h2>More daily practice</h2>
              <p>
                On {resource.provider}, look for {levels[level].name} on your chosen date. Their
                questions and solutions are hosted on their site.
              </p>
              <External resource={resource} />
            </div>
          ))}
      </div>
    )

  function toggle(t: Topic) {
    setSelected(selected.includes(t) ? selected.filter((other) => other !== t) : [...selected, t])
  }
  return (
    <div class="narrow">
      <h1>Custom practice</h1>
      <p>Choose your topics, then check each answer with a worked solution.</p>
      <form
        class="panel"
        onSubmit={(e) => {
          e.preventDefault()
          setQuestions(generate(selected, level, count, seed()))
          window.scrollTo(0, 0)
        }}
      >
        <fieldset>
          <legend>Topics at {levels[level].name}</legend>
          <button
            type="button"
            class="text-button"
            onClick={() => setSelected(selected.length ? [] : [...topics])}
          >
            {selected.length ? 'Clear selection' : 'Select all'}
          </button>
          <div class="options">
            {topics.map((t) => (
              <label key={t} class="check">
                <input type="checkbox" checked={selected.includes(t)} onChange={() => toggle(t)} />
                {catalog[t].skills[level]}
              </label>
            ))}
          </div>
        </fieldset>
        <label>
          Number of questions
          <select value={count} onChange={(e) => setCount(Number(e.currentTarget.value))}>
            {[1, 3, 5, 10, 15, 20].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        {!selected.length ? (
          <p role="status">Select at least one topic to start.</p>
        ) : (
          count < selected.length && (
            <p role="status">
              This set will cover the first {count} of your {selected.length} selected topics.
            </p>
          )
        )}
        <button class="button" disabled={!selected.length}>
          Start practice <ArrowRight size={18} />
        </button>
      </form>
    </div>
  )
}
