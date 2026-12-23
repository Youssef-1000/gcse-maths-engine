import type { ExamBoard } from './timetables'
import { navigate } from './navigation'
import { pathways } from './pathways'
import { href, topicHref } from './routes'
import type { TargetedMouseEvent } from 'preact'
import { useState } from 'preact/hooks'
import { ArrowLeft, ArrowUpRight, BookOpen, ChartColumn, ChevronRight, Lightbulb, Search, Star } from 'lucide-preact'
import type { Level } from '../engine/index.ts'
import { gradeLabel, gradeLevel, orderedGrades, genieTopics, type GenieTopic } from './maths-genie'
import { appearances, seriesTiers, reviewedSeries } from './appearances'
import { TopicChallenges } from './Spicy'
import { PastQuestions } from './TopicQuestion'
import { catalog } from './catalog'
import {
  allTopics, igcseTopics, internationalByCode, topicHint,
} from './igcse-topics'
import { levels } from './levels'
import { resources } from './resources'
import './topics.css'

function directoryFor(international: boolean) {
  return resources.find((r) => r.type === (international ? 'international-booklets' : 'booklets'))
}

function Provider({ international = false }: { international?: boolean }) {
  const directory = directoryFor(international)
  if (!directory) return <>Maths Genie</>
  return (
    <a class="provider-credit" href={directory.url} target="_blank" rel="noopener noreferrer">
      Maths Genie
    </a>
  )
}

// Static pages have no saved board. Only show a match after loading the preference.
function hasSeries(board?: ExamBoard) {
  return board === 'edexcel'
}

type TopicProps = { topic: GenieTopic; level: Level }

function frequencyTone(percentage: number) {
  if (percentage >= 75) return 'teal'
  if (percentage >= 50) return 'blue'
  if (percentage >= 25) return 'amber'
  if (percentage > 0) return 'rose'
  return 'slate'
}

function Frequency({
  result,
  dual = false,
}: {
  result: ReturnType<typeof appearances>
  dual?: boolean
}) {
  const { percentage, matches, total, tier } = result
  const description = `${tier} · ${percentage}% (${matches.length} of ${total} series)`
  return (
    <span
      class={'topic-percent ' + frequencyTone(percentage)}
      title={description}
      role="img"
      aria-label={description}
    >
      {dual && <span>{tier[0]}</span>}
      {percentage}%
    </span>
  )
}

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

function TopicLabel({ topic, level, board }: TopicProps & { board?: ExamBoard }) {
  const tiers = hasSeries(board) ? seriesTiers(level) : []
  return (
    <>
      <span class="topic-grade">{gradeLabel(topic.grade)}</span>
      <span class="topic-name">
        {topic.title}
        {topic.lesson && <small>Maths Genie · Lesson only</small>}
      </span>
      {tiers.length > 0 && (
        <span class="frequency-pair">
          {tiers.map((tier) => (
            <Frequency key={tier} result={appearances(topic, tier)} dual={tiers.length === 2} />
          ))}
        </span>
      )}
    </>
  )
}

function BookletLinks({ topic, initial }: { topic: GenieTopic; initial: number }) {
  const [index, setIndex] = useState(initial)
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

type LinkClick = TargetedMouseEvent<HTMLAnchorElement>
type ListState = { value: string; filter: string; code: string }

function plainClick(e: LinkClick) {
  return e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey
}

// Keep search terms and return links in the current tab's history, out of shared URLs.
function openTopic(e: LinkClick, label: string, list?: ListState) {
  if (!plainClick(e)) return
  e.preventDefault()
  if (list) history.replaceState({ topicList: list }, '')
  const from = location.pathname + location.search
  navigate(e.currentTarget.href, { topicBack: { from, label } })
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
            const skill = allTopics.find((t) => t.code === code)!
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
          const target = allTopics.find(t => t.code === code)!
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
  const index = Number(booklet) - 1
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
      <h1>{topic.title}</h1>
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
            <BookletLinks topic={topic} initial={topic.booklets[index] ? index : 0} />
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

function normalise(text: string) {
  return text
    .toLowerCase()
    .replace(/%/g, ' percent ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

// Keep familiar diagnostic terms searchable even where the directory uses
// a different name, such as "similar solids" and "similar shapes".
const aliases = Object.values(catalog).flatMap(({ codes, skills, category }) =>
  codes.map((code, i) => ({ code, terms: [skills[i], category] })),
)

const searchTerms: Record<string, string> = {
  '1.10': 'bodmas pemdas order of operations',
  '1.12': 'co ordinates',
  '2.14': 'mean mode median range',
  '3.17': 'translation reflection rotation enlargement',
  '4.3': 'highest common factor lowest least common multiple',
  '4.7': 'arithmetic sequence',
  '4.20': 'scatter plots correlation',
  '5.15': 'forming line equations straight line y mx c',
  '5.19': 'soh cah toa sine cosine tangent',
  '5.22': 'tree diagrams',
  '6.12': 'box and whisker diagrams quartiles',
  'i7.13': 'length of a vector',
  'i8.8': 'calculus derivatives gradient of a curve stationary points',
}

function searchText(topic: GenieTopic) {
  const code = internationalByCode.get(topic.code)?.sharedSkill ?? topic.code
  const terms = aliases.filter((alias) => alias.code === code).flatMap((alias) => alias.terms)
  return [
    topic.title,
    gradeLabel(topic.grade),
    searchTerms[code],
    ...terms,
    ...topic.booklets.map((b) => b.name),
  ].join(' ')
}

export function Topics({ level, search, board }: { level: Level; search: boolean; board?: ExamBoard }) {
  const international = board === 'igcse'
  const topics = international ? igcseTopics : genieTopics
  const saved: ListState | undefined = globalThis.history?.state?.topicList
  const [value, setValue] = useState(saved?.value ?? '')
  const [filter, setFilter] = useState(saved?.filter ?? 'all')
  const query = value.trim()
  const exactCode = /^\d+\.\d+$/.test(query)
  const words = normalise(query).split(' ')
  const matches = (text: string) => {
    const normal = normalise(text)
    return !query || words.every((word) => word && normal.includes(word))
  }
  const recommended = (grade: number) => gradeLevel(grade) === level
  const groups = orderedGrades(level)
    .filter(
      (grade) =>
        filter === 'all' || (filter === 'recommended' ? recommended(grade) : String(grade) === filter),
    )
    .map((grade) => ({
      grade,
      topics: topics.filter(
        (t) => t.grade === grade && (exactCode ? query === t.code.replace(/^i/, '') : matches(searchText(t))),
      ),
    }))
    .filter((group) => group.topics.length > 0)
  const count = groups.reduce((total, group) => total + group.topics.length, 0)
  function resultHref(topic: GenieTopic) {
    const index =
      query && !exactCode ? topic.booklets.findIndex((b) => b.name && matches(b.name)) : 0
    return topicHref(topic.code, index)
  }
  return (
    <div class="topic-library">
      <h1>{search ? 'Search topics' : 'Topic support'}</h1>
      <p>
        {international ? (
          <>
            Browse Edexcel iGCSE Maths A topics by grade. Open a topic for the exam booklet and
            solutions from <Provider international />.
          </>
        ) : (
          <>
            <Provider /> has a great selection of topic questions and solutions.{' '}
          </>
        )}
        {!international && (board === 'aqa'
          ? 'Choose a topic for a booklet. Edexcel GCSE questions are also available for extra practice.'
          : 'Choose a topic for a booklet or try a past Edexcel question with a worked solution.')}
      </p>
      {hasSeries(board) && (
        <div class="appearance-note">
          <strong>Past series appearances</strong>
          <p>
            We checked {reviewedSeries.length} Edexcel GCSE Maths series from {reviewedSeries.at(-1)} to{' '}
            {reviewedSeries[0]}. Choose a topic to see which papers included it.
          </p>
          <details>
            <summary>How we counted</summary>
            <p>
              We checked all three papers and mark schemes for each tier. A topic counts once per series,
              even if it appears in several questions. June and November count separately. We round each
              percentage to the nearest whole number.
            </p>
            <p>
              <strong>Included series</strong>
              <br />
              {reviewedSeries.join(', ')}.
            </p>
            <p>
              SpawnPoint Maths matched the skills assessed to Maths Genie topics with the help of text
              analysis. Some questions cover several skills, and we may have missed a match. We exclude
              series we couldn’t check in full. 0% means we found no match for that tier. These figures
              can’t predict your next paper.
            </p>
          </details>
        </div>
      )}
      <div class="topic-filters">
        <label class="find">
          <Search size={20} aria-hidden="true" />
          <input
            type="search"
            placeholder="Search topics, e.g. fractions"
            aria-label="Search topics"
            value={value}
            onInput={(e) => setValue(e.currentTarget.value)}
          />
        </label>
        <select
          aria-label="Filter by grade"
          value={filter}
          onChange={(e) => setFilter(e.currentTarget.value)}
        >
          <option value="all">All grades</option>
          <option value="recommended">Recommended</option>
          {orderedGrades(level).map((grade) => (
            <option key={grade} value={grade}>
              {gradeLabel(grade)}
            </option>
          ))}
        </select>
      </div>
      <div class="topic-summary" role="status">
        {count ? (
          <span>
            {count} {count === 1 ? 'topic' : 'topics'}
          </span>
        ) : (
          <span>No matching topics. Try a different search or grade.</span>
        )}
        {(value || filter !== 'all') && (
          <button
            class="text-button"
            onClick={() => {
              setValue('')
              setFilter('all')
            }}
          >
            Show all topics
          </button>
        )}
      </div>
      {groups.map(({ grade, topics }) => (
        <section key={grade} class={'grade-group tone' + gradeLevel(grade)}>
          <div class="grade-heading">
            <h2>{gradeLabel(grade)}</h2>
            {recommended(grade) && (
              <span class="grade-recommended">
                <Star size={14} fill="currentColor" aria-hidden="true" />
                Recommended for {levels[level].name}
              </span>
            )}
            {hasSeries(board) && (
              <span class="series-tier">
                {level === 1 ? 'F = Foundation · H = Higher' : seriesTiers(level)[0] + ' papers'}
              </span>
            )}
          </div>
          <ul>
            {topics.map((topic) => (
              <li key={topic.code}>
                <a
                  class="topic-row"
                  id={'topic-' + topic.code}
                  href={resultHref(topic)}
                  onClick={(e) =>
                    openTopic(e, search || query || filter !== 'all' ? 'Back to results' : 'All topics', {
                      value,
                      filter,
                      code: topic.code,
                    })
                  }
                >
                  <TopicLabel board={board} topic={topic} level={level} />
                  <ChevronRight size={17} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
