import { useLayoutEffect, useRef, useState } from 'preact/hooks'
import { ArrowLeft, ArrowUpRight, ChevronRight, Search, Star } from 'lucide-preact'
import type { Level } from '../engine/index.ts'
import { gradeLabel, gradeLevel, orderedGrades, genieTopics, type GenieTopic } from './maths-genie'
import { appearances, seriesTiers, reviewedSeries } from './appearances'
import { edexcelPapers } from './edexcel'
import { catalog } from './catalog'
import { Modal } from './Modal'
import { levels } from './levels'
import { resources } from './resources'
import './topics.css'

const directory = resources.find((r) => r.type === 'booklets')

function Provider() {
  return (
    <a class="genie-credit" href={directory?.url} target="_blank" rel="noopener noreferrer">
      Maths Genie
    </a>
  )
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
    <div class="series-detail">
      <h3>Past series appearances</h3>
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
          <details class="tier-detail" key={tier} open={tiers.length === 1}>
            <summary>{heading}</summary>
            {matches.map(({ session, papers }) => {
              const documents = edexcelPapers(session, tier)
              return (
                <div class="series-links" key={session}>
                  <strong>{session}</strong>
                  {papers.map(({ index, questions }) => {
                    const { number, paper, scheme, code } = documents[index]
                    const context = `Paper ${number}, Pearson Edexcel ${session} ${tier}, ${code}`
                    const references = questions.map((q) => 'Q' + q).join(', ')
                    return (
                      <div key={code} class="evidence-row">
                        <a
                          href={paper}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Paper ${number} · ${references}, Pearson Edexcel ${session} ${tier}, ${code}`}
                        >
                          Paper {number} · {references}
                          <ArrowUpRight size={14} aria-hidden="true" />
                        </a>
                        <a
                          href={scheme}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Mark scheme for ${context}`}
                        >
                          Mark scheme <ArrowUpRight size={14} aria-hidden="true" />
                        </a>
                      </div>
                    )
                  })}
                </div>
              )
            })}
          </details>
        )
      })}
    </div>
  )
}

function TopicLabel({ topic, level }: TopicProps) {
  const tiers = seriesTiers(level)
  return (
    <>
      <span class="topic-grade">{gradeLabel(topic.grade)}</span>
      <span class="topic-name">
        {topic.title}
        {topic.lesson && <small>Lesson only</small>}
      </span>
      <span class="frequency-pair">
        {tiers.map((tier) => (
          <Frequency key={tier} result={appearances(topic, tier)} dual={tiers.length === 2} />
        ))}
      </span>
    </>
  )
}

function BookletLinks({ topic, level, initial = 0 }: TopicProps & { initial?: number }) {
  const [index, setIndex] = useState(initial)
  if (topic.lesson)
    return (
      <div class="booklets">
        <p>
          <Provider /> lists a lesson only for this topic.{' '}
          <a class="text-button" href={topic.lesson} target="_blank" rel="noopener noreferrer">
            Open lesson <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        </p>
        <SeriesDetail topic={topic} level={level} />
      </div>
    )
  const booklet = topic.booklets[index]
  return (
    <div class="booklets">
      <p>
        <Provider /> · {gradeLabel(topic.grade)}
      </p>
      {topic.booklets.length > 1 && (
        <label>
          Booklet
          <select value={index} onChange={(e) => setIndex(Number(e.currentTarget.value))}>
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
      <p>The exam questions booklet and solutions open as PDFs on Maths Genie in a new tab.</p>
      <SeriesDetail topic={topic} level={level} />
    </div>
  )
}

function Unavailable() {
  return <p>Maths Genie links are currently under review. Please check back later.</p>
}

export function TopicPage({ topic, level }: TopicProps) {
  return (
    <div class="narrow">
      <a href="#topics" class="text-button">
        <ArrowLeft size={16} /> All topics
      </a>
      <h1>{topic.title}</h1>
      <div class="panel">
        {directory ? <BookletLinks topic={topic} level={level} /> : <Unavailable />}
      </div>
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
  '5.19': 'soh cah toa sine cosine tangent',
  '5.22': 'tree diagrams',
  '6.12': 'box and whisker diagrams quartiles',
}

function searchText(topic: GenieTopic) {
  const terms = aliases.filter((alias) => alias.code === topic.code).flatMap((alias) => alias.terms)
  return [
    topic.title,
    gradeLabel(topic.grade),
    searchTerms[topic.code],
    ...terms,
    ...topic.booklets.map((b) => b.name),
  ].join(' ')
}

export function Topics({ level, search }: { level: Level; search: boolean }) {
  const [value, setValue] = useState('')
  const [filter, setFilter] = useState('all')
  const [selected, setSelected] = useState<GenieTopic>()
  const dialog = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    if (selected && dialog.current) {
      dialog.current.showModal()
      dialog.current.scrollTop = 0
    }
  }, [selected])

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
      topics: genieTopics.filter(
        (t) => t.grade === grade && (exactCode ? query === t.code : matches(searchText(t))),
      ),
    }))
    .filter((group) => group.topics.length > 0)
  const count = groups.reduce((total, group) => total + group.topics.length, 0)
  const initial =
    query && !exactCode ? (selected?.booklets.findIndex((b) => b.name && matches(b.name)) ?? -1) : 0
  if (!directory) return <Unavailable />
  return (
    <div class="topic-library">
      <h1>{search ? 'Search topics' : 'Topic support'}</h1>
      <p>
        <Provider /> has a great selection of topic questions and solutions. We’ve grouped them by Maths
        Genie’s suggested grades.
      </p>
      <div class="appearance-note">
        <strong>Past series appearances</strong>
        <p>
          We checked {reviewedSeries.length} Edexcel GCSE Maths series from {reviewedSeries.at(-1)} to{' '}
          {reviewedSeries[0]}. Choose a topic to see the exact questions and mark schemes.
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
            <span class="series-tier">
              {level === 1 ? 'F = Foundation · H = Higher' : seriesTiers(level)[0] + ' papers'}
            </span>
          </div>
          <ul>
            {topics.map((topic) => (
              <li key={topic.code}>
                <button class="topic-row" aria-haspopup="dialog" onClick={() => setSelected(topic)}>
                  <TopicLabel topic={topic} level={level} />
                  <ChevronRight size={17} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <Modal
        dialogRef={dialog}
        onClose={() => setSelected(undefined)}
        title={selected?.title ?? 'Maths Genie'}
      >
        {selected && (
          <BookletLinks
            key={selected.code + '-' + initial}
            topic={selected}
            level={level}
            initial={Math.max(0, initial)}
          />
        )}
      </Modal>
    </div>
  )
}
