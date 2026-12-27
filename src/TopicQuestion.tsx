import { CopyLink } from './CopyLink'
import { href } from './sections'
import { byKey, topicHref } from './routes'
import { ArrowLeft, ArrowUpRight, ChevronDown, FileText } from 'lucide-preact'
import { FinalAnswer, WorkingSteps } from './WorkingSteps'
import { seriesTiers } from './appearances'
import { gcseByCode } from './maths-genie'
import { useState } from 'preact/hooks'
import { useWorking } from './use-working'
import { questionSource } from './question-source'
import { catalogue, type Exercise } from './exercise-catalogue'
import type { Level } from '../engine/index.ts'

function PearsonNote() {
  return (
    <p class="pearson-note">
      Each link opens Pearson’s full PDF in a new tab. If it opens at the cover, go to the page shown.
    </p>
  )
}

function QuestionLink({ q }: { q: Exercise }) {
  const [open, setOpen] = useState(false)
  const { loaded, status } = useWorking(q, open)
  const pages =
    q.firstPage === q.lastPage ? 'Page ' + q.firstPage : 'Pages ' + q.firstPage + '–' + q.lastPage
  const reference = q.session + ' · Paper ' + q.paper + ' · Q' + q.number
  return (
    <div class="exam-entry">
      <a href={questionSource(q)} target="_blank" rel="noopener noreferrer">
        <span>
          <strong>{reference}</strong>
          <span>
            {q.tier} · {q.paper[0] === '1' ? 'Non-calculator' : 'Calculator'} · {pages}
          </span>
        </span>
        <ArrowUpRight size={18} aria-hidden="true" />
      </a>
      <details class="exam-working" onToggle={(e) => setOpen(e.currentTarget.open)}>
        <summary aria-label={'Worked solution for ' + reference}>
          Worked solution <ChevronDown size={16} aria-hidden="true" />
        </summary>
        <small>By SpawnPoint Maths</small>
        {status}
        {loaded && (
          <>
            <WorkingSteps id={q.id} solution={loaded} />
            <FinalAnswer answer={loaded.answer} />
          </>
        )}
      </details>
    </div>
  )
}

export function PastQuestions({ code, level }: { code: string; level: Level }) {
  const tiers = seriesTiers(level)
  const choices = catalogue
    .filter((q) => q.topic === code)
    .sort((a, b) => Number(tiers.includes(b.tier)) - Number(tiers.includes(a.tier)))
  if (!choices.length) return null
  return (
    <section class="panel exam-choices">
      <h2><FileText size={21} aria-hidden="true" /> Edexcel past questions</h2>
      <PearsonNote />
      {choices.map((q) => (
        <QuestionLink key={q.id} q={q} />
      ))}
    </section>
  )
}

// Keep previously shared #question links usable.
export function TopicQuestion({ id }: { id: string }) {
  const q = catalogue.find((entry) => entry.id === id)
  const topic = q && gcseByCode.get(q.topic)
  if (!q || !topic)
    return (
      <div class="narrow">
        <h1>Question unavailable</h1>
        <a href={href('topics')} class="text-button">
          <ArrowLeft size={16} /> Find another topic
        </a>
      </div>
    )
  return (
    <article class="narrow">
      <a href={topicHref(q.topic)} class="text-button">
        <ArrowLeft size={16} /> Back to topic
      </a>
      <div class="share-row">
        <h1>{topic.title}</h1>
        <CopyLink path={byKey.get('question/' + id)!.path} />
      </div>
      <section class="panel">
        <h2>Pearson Edexcel · Question {q.number}</h2>
        <PearsonNote />
        <QuestionLink key={id} q={q} />
      </section>
    </article>
  )
}
