import { useLayoutEffect, useRef, useState } from 'preact/hooks'
import { ArrowLeft, ArrowUpRight, ChevronRight, Search, Star } from 'lucide-preact'
import type { Level } from '../engine/index.ts'
import { gradeLabel, gradeLevel, grades, genieTopics, type GenieTopic } from './maths-genie'
import { appearances, seriesTier } from './appearances'
import { examPapers } from './exam-papers'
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

function SeriesDetail({ topic, level }: TopicProps) {
  const { tier, matches, total } = appearances(topic, level)
  return (
    <div class="series-detail">
      <h3>Past series appearances</h3>
      <p>
        We found this topic in {matches.length} of {total} Pearson Edexcel {tier} June series
        (2023–2025).
      </p>
      {matches.map(({ year, papers }) => (
        <div class="series-links" key={year}>
          <strong>June {year}</strong>
          {examPapers('Pearson Edexcel', year, tier)
            .filter(({ number }) => papers.includes(number))
            .map(({ number, paper, code }) => (
              <a
                key={code}
                href={paper}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Paper ${number}, Pearson Edexcel June ${year} ${tier}, ${code}`}
              >
                Paper {number}
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            ))}
        </div>
      ))}
    </div>
  )
}

function TopicLabel({ topic, level }: TopicProps) {
  const { percentage, matches, total, tier } = appearances(topic, level)
  const description = `${percentage}% of past Edexcel ${tier} series (${matches.length} of ${total})`
  return (
    <>
      <span class="topic-grade">{gradeLabel(topic.grade)}</span>
      <span class="topic-name">
        {topic.title}
        {topic.lesson && <small>Lesson only</small>}
      </span>
      <span class="topic-percent" title={description} aria-label={description} role="img">
        {percentage}%
      </span>
    </>
  )
}

function BookletLinks({ topic, level, initial = 0 }: TopicProps & { initial?: number }) {
  const [index, setIndex] = useState(initial)
  if (topic.lesson)
    return (
      <p>
        <Provider /> lists a lesson only for this topic.{' '}
        <a class="text-button" href={topic.lesson} target="_blank" rel="noopener noreferrer">
          Open lesson <ArrowUpRight size={18} aria-hidden="true" />
        </a>
      </p>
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
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

// Keep familiar diagnostic terms searchable even where the directory uses
// a different name, such as "similar solids" and "similar shapes".
const aliases = Object.values(catalog).flatMap(({ codes, skills, category }) =>
  codes.map((code, i) => ({ code, terms: [skills[i], category] })),
)

function searchText(topic: GenieTopic) {
  const terms = aliases.filter((alias) => alias.code === topic.code).flatMap((alias) => alias.terms)
  return [topic.title, gradeLabel(topic.grade), ...terms, ...topic.booklets.map((b) => b.name)].join(' ')
}

export function Topics({ level, search }: { level: Level; search: boolean }) {
  const [value, setValue] = useState('')
  const [filter, setFilter] = useState('all')
  const [selected, setSelected] = useState<GenieTopic>()
  const dialog = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    if (selected) dialog.current?.showModal()
  }, [selected])

  const words = normalise(value).split(' ')
  const matches = (text: string) => words.every((word) => normalise(text).includes(word))
  const recommended = (grade: number) => gradeLevel(grade) === level
  const groups = grades
    .filter(
      (grade) =>
        filter === 'all' || (filter === 'recommended' ? recommended(grade) : String(grade) === filter),
    )
    .sort((a, b) => Number(recommended(b)) - Number(recommended(a)))
    .map((grade) => ({
      grade,
      topics: genieTopics.filter(
        (t) => t.grade === grade && (value.trim() === t.code || matches(searchText(t))),
      ),
    }))
    .filter((group) => group.topics.length > 0)
  const count = groups.reduce((total, group) => total + group.topics.length, 0)
  const initial = selected?.booklets.findIndex((b) => b.name && matches(b.name)) ?? -1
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
          We checked the June 2023, 2024 and 2025 Edexcel GCSE Maths papers. The percentage shows how
          often each topic came up.
        </p>
        <details>
          <summary>How we counted</summary>
          <p>
            SpawnPoint Maths reviewed all three papers per tier each June. We count a topic once per
            year, even if it appears on several papers. For example, 67% means two of the three years. We
            grouped questions by the skills they test. A 0% means we didn’t spot the topic in this
            sample. It could still come up next time.
          </p>
          <p>
            Grades 1–3 use Foundation papers and grades 6–9 use Higher. Grades 4–5 follow your selected
            practice level.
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
          {grades.map((grade) => (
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
            <span class="series-tier">Edexcel {seriesTier(grade, level)}</span>
          </div>
          <ul>
            {topics.map((topic) => (
              <li key={topic.code}>
                {topic.lesson ? (
                  <a class="topic-row" href={topic.lesson} target="_blank" rel="noopener noreferrer">
                    <TopicLabel topic={topic} level={level} />
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </a>
                ) : (
                  <button class="topic-row" aria-haspopup="dialog" onClick={() => setSelected(topic)}>
                    <TopicLabel topic={topic} level={level} />
                    <ChevronRight size={17} aria-hidden="true" />
                  </button>
                )}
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
