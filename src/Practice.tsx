import { useState } from 'preact/hooks'
import { ArrowRight } from 'lucide-preact'
import { daily, diagnostic, generate, type Question, type Topic } from '../engine/index.ts'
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

export function Practice({
  study,
  mode,
  topic,
}: {
  study: Study
  mode: 'daily' | 'drill' | 'diagnostic'
  topic?: Topic
}) {
  const { level } = study
  const [date, setDate] = useState(today)
  const [session, setSession] = useState(0)
  const [questions, setQuestions] = useState<Question[] | undefined>(() => {
    if (mode === 'diagnostic') return diagnostic
    if (mode === 'drill' && topic) return generate([topic], level, 5, seed())
  })
  const title =
    mode === 'diagnostic' ? 'Find your level' : topic ? catalog[topic].skills[level] : 'Daily warm-up'

  if (questions)
    return (
      <Quiz
        key={session}
        questions={questions}
        title={title}
        diagnostic={mode === 'diagnostic'}
        study={study}
        retry={() => {
          setSession(session + 1)
          if (mode === 'daily') setQuestions(undefined)
          if (mode === 'drill' && topic) setQuestions(generate([topic], level, 5, seed()))
          window.scrollTo(0, 0)
        }}
      />
    )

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
              On {resource.provider}, look for {levels[level].name} on your chosen date. Their questions
              and solutions are hosted on their site.
            </p>
            <External resource={resource} />
          </div>
        ))}
    </div>
  )
}
