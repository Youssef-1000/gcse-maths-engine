import { ArrowLeft, ArrowUpRight, ChevronDown, ChevronRight } from 'lucide-preact'
import { useState } from 'preact/hooks'
import { ExamSketch } from './ExamSketch'
import { edexcelPapers } from './edexcel'
import { seriesTiers } from './appearances'
import { genieTopics } from './maths-genie'
import { topicExercises } from './topic-exercises'
import type { Level } from '../engine/index.ts'
import type { ComponentChildren } from 'preact'

export function TopicSources({
  code,
  level,
  showExams,
  children,
}: {
  code: string
  level: Level
  showExams: boolean
  children: ComponentChildren
}) {
  const [exams, setExams] = useState(showExams)
  const tiers = seriesTiers(level)
  const choices = topicExercises
    .filter((q) => q.topic === code)
    .sort((a, b) => Number(tiers.includes(b.tier)) - Number(tiers.includes(a.tier)))
  if (!choices.length) return <>{children}</>
  return (
    <>
      <div class="source-switch" role="group" aria-label="Question source">
        <button aria-pressed={!exams} onClick={() => setExams(false)}>
          Maths Genie
        </button>
        <button aria-pressed={exams} onClick={() => setExams(true)}>
          Edexcel past questions
        </button>
      </div>
      {exams ? (
        <div class="exam-choices">
          <p>
            Practise the maths from a Pearson Edexcel GCSE question. Each link opens one exercise with a
            worked solution by SpawnPoint Maths.
          </p>
          {choices.map((q) => (
            <a key={q.id} href={'#question/' + q.id}>
              <span>
                <strong>
                  {q.session} · Paper {q.paper} · Q{q.number}
                </strong>
                <span>
                  {q.tier} · {q.paper[0] === '1' ? 'Non-calculator' : 'Calculator'}
                </span>
              </span>
              <ChevronRight size={19} aria-hidden="true" />
            </a>
          ))}
        </div>
      ) : (
        children
      )}
    </>
  )
}

export function TopicQuestion({ id }: { id: string }) {
  const q = topicExercises.find((entry) => entry.id === id)
  const topic = genieTopics.find((t) => t.code === q?.topic)
  if (!q || !topic)
    return (
      <div class="narrow">
        <h1>Question unavailable</h1>
        <a href="#topics" class="text-button">
          <ArrowLeft size={16} /> Find another topic
        </a>
      </div>
    )
  const original = edexcelPapers(q.session, q.tier)[Number(q.paper[0]) - 1]
  return (
    <article class="narrow focused-exam">
      <a href={'#edexcel/' + q.topic} class="text-button">
        <ArrowLeft size={16} /> Back to topic
      </a>
      <h1>{topic.title}</h1>
      <p>
        Pearson Edexcel GCSE Maths · {q.session} · {q.tier}
      </p>
      <section class="panel">
        <small>
          Paper {q.paper} · {q.paper[0] === '1' ? 'Non-calculator' : 'Calculator'}
        </small>
        <h2>Question {q.number}</h2>
        <p class="exam-prompt">{q.prompt}</p>
        <details class="exam-working">
          <summary>
            Worked solution <ChevronDown size={18} aria-hidden="true" />
          </summary>
          <ol>
            {q.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <ExamSketch id={q.id} />
          <div class="exam-answer">
            <small>Answer</small>
            <strong>{q.answer}</strong>
          </div>
        </details>
      </section>
      <p class="focus-note">
        Based on Pearson Edexcel 1MA1/{q.paper}, {q.session}, Q{q.number}. SpawnPoint Maths explains the
        relevant part in its own words. The original may include a diagram or extra parts.
      </p>
      {q.soloPage && (
        <a
          class="text-button"
          href={original.paper + '#page=' + q.soloPage + '&view=Fit'}
          target="_blank"
          rel="noopener noreferrer"
        >
          Original question · page {q.soloPage} of Pearson’s full PDF{' '}
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      )}
    </article>
  )
}
