import type { ExamBoard } from './timetables'
import { topicHref } from './topic-links'
import { useState } from 'preact/hooks'
import { ChevronRight, Search, Star } from 'lucide-preact'
import type { Level } from '../engine/index.ts'
import { gradeLabel, gradeLevel, orderedGrades, genieTopics } from './maths-genie'
import { appearances, seriesTiers, reviewedSeries } from './appearances'
import { searchTopics } from './topic-search'
import { igcseTopics } from './igcse-topics'
import { levels } from './levels'
import { Provider, Frequency, hasSeries, openTopic, type ListState, type TopicProps } from './topic-ui'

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

export function Topics({ level, search, board }: { level: Level; search: boolean; board?: ExamBoard }) {
  const international = board === 'igcse'
  const topics = international ? igcseTopics : genieTopics
  const saved: ListState | undefined = globalThis.history?.state?.topicList
  const [value, setValue] = useState(saved?.value ?? '')
  const [filter, setFilter] = useState(saved?.filter ?? 'all')
  const query = value.trim()
  const recommended = (grade: number) => gradeLevel(grade) === level
  const grades = orderedGrades(level).filter((grade) =>
    filter === 'all' || (filter === 'recommended' ? recommended(grade) : String(grade) === filter),
  )
  const groups = searchTopics(topics, grades, query)
  const count = groups.reduce((total, group) => total + group.results.length, 0)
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
      {groups.map(({ grade, results }) => (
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
            {results.map(({ topic, booklet }) => (
              <li key={topic.code}>
                <a
                  class="topic-row"
                  id={'topic-' + topic.code}
                  href={topicHref(topic.code, booklet)}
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
