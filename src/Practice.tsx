import { useState } from 'preact/hooks'
import { diagnostic, generate, type Topic } from '../engine/index.ts'
import { catalog } from './catalog'
import { Quiz } from './Quiz'
import type { Study } from './state'

export function Practice({ study, topic }: { study: Study; topic?: Topic }) {
  const [session, setSession] = useState(0)
  const newSet = () =>
    topic
      ? generate([topic], study.level, 5, crypto.getRandomValues(new Uint32Array(1))[0])
      : diagnostic
  const [questions, setQuestions] = useState(newSet)

  return (
    <Quiz
      key={session}
      questions={questions}
      title={topic ? catalog[topic].skills[study.level] : 'Find your level'}
      diagnostic={!topic}
      study={study}
      retry={() => {
        setSession(session + 1)
        setQuestions(newSet())
        window.scrollTo(0, 0)
      }}
    />
  )
}
