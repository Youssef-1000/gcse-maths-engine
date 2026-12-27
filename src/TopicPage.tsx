import { topicHint } from './topic-hint'
import { CopyLink } from './CopyLink'
import type { ExamBoard } from './timetables'
import { pathways } from './pathways'
import { href } from './sections'
import { topicHref } from './topic-links'
import { useState } from 'preact/hooks'
import { ArrowLeft, ArrowUpRight, BookOpen, ChartColumn, ChevronRight, Lightbulb } from 'lucide-preact'
import { gradeLabel, type GenieTopic } from './maths-genie'
import { appearances, seriesTiers } from './appearances'
import { TopicChallenges } from './Spicy'
import { PastQuestions } from './TopicQuestion'
import { topicByCode, internationalByCode } from './igcse-topics'
import { directoryFor, Provider, Frequency, hasSeries, plainClick, openTopic, type TopicProps } from './topic-ui'

function SeriesDetail({ topic, level }: TopicProps) {
  const tiers = seriesTiers(level)
  return (
    <section class="panel series-detail">
      <h2><ChartColumn size={21} aria-hidden="true" /> Past series appearances</h2>
      <p>Pearson Edexcel GCSE Maths · 1MA1</p>
      {tiers.map((tier) => {
        const result = appearances(topic, tier)
        const { matches, total } = result
        const heading = (
          <span class="frequency-summary">
            <strong>{tier}</strong> {matches.length} of {total} series <Frequency result={result} />
          </span>
        )
        if (!matches.length)
          return (
            <div key={tier} class="tier-detail">
              {heading}
            </div>
          )
        return (
          <details class="tier-detail" key={tier}>
            <summary>{heading}</summary>
            <p>All matching references, including questions without a worked solution here.</p>
            {matches.map(({ session, papers }) => (
              <div class="series-links" key={session}>
                <strong>{session}</strong>
                {papers.map(({ index, questions }) => (
                  <span key={index}>
                    Paper {index + 1} · {questions.map((n) => 'Q' + n).join(', ')}
                  </span>
                ))}
              </div>
            ))}
          </details>
        )
      })}
    </section>
  )
}

function BookletLinks({ topic, index, setIndex }: { topic: GenieTopic; index: number; setIndex: (n: number) => void }) {
  function chooseBooklet(next: number) {
    setIndex(next)
    history.replaceState(history.state, '', topicHref(topic.code, next))
  }
  if (topic.lesson)
    return (
      <p>
        Only a lesson is available for this topic.{' '}
        <a class="text-button" href={topic.lesson} target="_blank" rel="noopener noreferrer">
          Open lesson <ArrowUpRight size={18} aria-hidden="true" />
        </a>
      </p>
    )
  const booklet = topic.booklets[index]
  return (
    <>
      {topic.booklets.length > 1 && (
        <label>
          Booklet
          <select value={index} onChange={(e) => chooseBooklet(Number(e.currentTarget.value))}>
            {topic.booklets.map(({ name }, i) => (
              <option key={i} value={i}>
                {name}
              </option>
            ))}
          </select>
        </label>
      )}
      <div class="booklet-links">
        <a class="button" href={booklet.questions} target="_blank" rel="noopener noreferrer">
          Questions <ArrowUpRight size={18} aria-hidden="true" />
        </a>
        <a class="button" href={booklet.solutions} target="_blank" rel="noopener noreferrer">
          Solutions <ArrowUpRight size={18} aria-hidden="true" />
        </a>
      </div>
      <p>
        {internationalByCode.has(topic.code)
          ? 'The exam booklet and solutions open on Maths Genie in a new tab.'
          : 'The exam questions booklet and solutions open as PDFs on Maths Genie in a new tab.'}
      </p>
    </>
  )
}

function Unavailable() {
  return <p>Maths Genie links are currently under review. Please check back later.</p>
}

function TopicHint({ topic }: { topic: GenieTopic }) {
  const [hint, ...codes] = topicHint(topic.code)
  return (
    <aside class="topic-hint" aria-labelledby="prerequisites-title">
      <h2 id="prerequisites-title">
        <Lightbulb size={20} aria-hidden="true" /> Topic prerequisites
      </h2>
      <p>{hint}</p>
      {codes.length > 0 && (
        <p>
          If you’re stuck, revisit{' '}
          {codes.map((code, index) => {
            const skill = topicByCode(code)!
            return (
              <span key={code}>
                {index > 0 && ' or '}
                <a href={topicHref(code)} onClick={(e) => openTopic(e, 'Back to ' + topic.title)}>
                  {skill.title}
                  {skill.title === topic.title && ' (' + gradeLabel(skill.grade) + ')'}
                </a>
              </span>
            )
          })}.
        </p>
      )}
    </aside>
  )
}

function NextSteps({ topic }: { topic: GenieTopic }) {
  return (
    <section class="next-steps" aria-labelledby="next-title">
      <h2 id="next-title">What to learn next</h2>
      <div>
        {(internationalByCode.get(topic.code)?.onward ?? pathways[topic.code]).map((code, i) => {
          const target = topicByCode(code)!
          return (
            <a key={code} class="panel" href={topicHref(code)}
              onClick={(e) => openTopic(e, 'Back to ' + topic.title)}>
              <small>{i === 0 ? 'Next' : 'Beyond'} · {gradeLabel(target.grade)}</small>
              <strong>{target.title}</strong>
              <ChevronRight size={20} aria-hidden="true" />
            </a>
          )
        })}
      </div>
    </section>
  )
}

export function TopicPage({ topic, level, booklet, board }: TopicProps & { booklet?: string; board?: ExamBoard }) {
  const international = internationalByCode.get(topic.code)
  const back = globalThis.history?.state?.topicBack
  const [index, setIndex] = useState(() => topic.booklets[Number(booklet) - 1] ? Number(booklet) - 1 : 0)
  return (
    <div class="narrow topic-page">
      <a
        href={back?.from || href('topics')}
        class="text-button"
        onClick={(e) => {
          if (!back || !plainClick(e)) return
          e.preventDefault()
          history.back()
        }}
      >
        <ArrowLeft size={16} aria-hidden="true" /> {back?.label || 'All topics'}
      </a>
      <div class="share-row">
        <h1>{topic.title}</h1>
        <CopyLink path={topicHref(topic.code, index)} />
      </div>
      <TopicHint topic={topic} />
      <div class="topic-resources">
        <section class="panel booklets">
          <h2>
            <BookOpen size={21} aria-hidden="true" />
            <span>
              <Provider international={!!international} />
              {international && ' · Edexcel iGCSE A'} · {gradeLabel(topic.grade)}
            </span>
          </h2>
          {directoryFor(!!international) ? (
            <BookletLinks topic={topic} index={index} setIndex={setIndex} />
          ) : (
            <Unavailable />
          )}
        </section>
        {!international && <PastQuestions code={topic.code} level={level} />}
        {!international && hasSeries(board) && <SeriesDetail topic={topic} level={level} />}
      </div>
      <TopicChallenges code={international?.sharedSkill ?? topic.code} />
      <NextSteps topic={topic} />
    </div>
  )
}
