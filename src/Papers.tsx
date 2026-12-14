import { useRef, useState } from 'preact/hooks'
import { ArrowUpRight, Info, BookOpen } from 'lucide-preact'
import type { Level } from '../engine/index.ts'
import { boards, examPapers, years, type ExamYear, type Tier } from './exam-papers'
import { courses, internationalPapers, internationalYears, type Course } from './igcse'
import { pmt, pmtIndex, type ModelAnswer } from './model-answers'
import { resources } from './resources'

const available = boards.flatMap((name) => {
  const resource = resources.find((r) => r.type === 'papers' && r.provider === name)
  return resource ? [{ name, archive: resource.url }] : []
})

type Paper = {
  number: number
  code: string
  type?: string
  paper: string
  scheme: string
  answer?: ModelAnswer
}

function PaperRow({ item, context }: { item: Paper; context: string }) {
  const { number, code, type, paper, scheme, answer } = item
  const details = type ? `${type} · ${code}` : code
  const description = `for Paper ${number}, ${context} ${code}`
  return (
    <li>
      <a
        class="paper-link"
        href={paper}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Paper ${number} ${details}, ${context}`}
      >
        <strong>
          Paper {number} <ArrowUpRight size={17} aria-hidden="true" />
        </strong>
        <span>{details}</span>
      </a>
      <a
        class="scheme-link"
        href={scheme}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Mark scheme ${description}`}
      >
        Mark scheme <ArrowUpRight size={15} aria-hidden="true" />
      </a>
      {answer && (
        <a
          class="answer-link"
          href={answer.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Model answers by ${answer.provider} ${description}`}
        >
          <BookOpen size={17} aria-hidden="true" />
          <span>
            Model answers <span>by {answer.provider}</span>
          </span>
          <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      )}
    </li>
  )
}

function AnswerShortcut({ year, select }: { year?: ExamYear; select: (year: ExamYear) => void }) {
  if (!year) return null
  return (
    <button
      class="answer-shortcut"
      onClick={(e) => {
        // Keep keyboard and phone users at the chosen board as the list grows.
        const heading = e.currentTarget.closest('section')?.querySelector('h2')
        select(year)
        requestAnimationFrame(() => heading?.focus())
      }}
    >
      See June {year} with model answers
    </button>
  )
}

export function Papers({ level }: { level: Level }) {
  const boardPicker = useRef<HTMLSelectElement>(null)
  const [international, setInternational] = useState(false)
  const [course, setCourse] = useState<Course>('Maths A')
  const [regional, setRegional] = useState(false)
  const [board, setBoard] = useState('All boards')
  const initialTier = level >= 2 ? 'Higher' : 'Foundation'
  const [gcseTier, setGcseTier] = useState<Tier>(initialTier)
  const [igcseTier, setIgcseTier] = useState<Tier>(initialTier)
  const tier = international ? igcseTier : gcseTier
  const setTier = international ? setIgcseTier : setGcseTier
  const [gcseYear, setGcseYear] = useState<ExamYear>(years[0])
  const [igcseYear, setIgcseYear] = useState<ExamYear>(internationalYears[0])
  const [type, setType] = useState('All papers')
  const visible = available.filter(({ name }) => board === 'All boards' || board === name)
  const year = international ? igcseYear : gcseYear
  const setYear = international ? setIgcseYear : setGcseYear
  const mathsB = international && course === 'Maths B'
  const variant = regional ? 'Regional (R)' : 'Standard'
  const igcse = (value: ExamYear) => internationalPapers(course, value, tier, regional)
  const internationalSeries = international ? igcse(year) : []
  const igcseContext = `Edexcel IGCSE ${course} June ${year} · ${mathsB ? '' : tier + ' · '}${variant}`

  return (
    <>
      <h1>Exam practice</h1>
      <p>Choose a past paper, mark scheme or model answers. Each PDF opens in a new tab.</p>
      <div class="qualification" role="group" aria-label="Qualification">
        <button aria-pressed={!international} onClick={() => setInternational(false)}>
          GCSE
        </button>
        <button aria-pressed={international} onClick={() => setInternational(true)}>
          Edexcel IGCSE
        </button>
      </div>
      <p class="board-tip">
        <Info size={19} aria-hidden="true" />
        {international ? (
          <span>
            Check your paper code. <strong>4MA1</strong> is Maths A and <strong>4MB1</strong> is Maths B.
            Choose Regional if the code ends in R.
          </span>
        ) : (
          <span>
            <strong>Not sure which exam board?</strong> Try asking your teacher or{' '}
            {available.some(({ name }) => name === 'Pearson Edexcel') && board !== 'Pearson Edexcel' ? (
              <button
                onClick={() => {
                  setBoard('Pearson Edexcel')
                  boardPicker.current?.focus()
                }}
              >
                start with Edexcel
              </button>
            ) : (
              'start with Edexcel'
            )}
            .
          </span>
        )}
      </p>
      <div class="filters exam-filters">
        {international ? (
          <label>
            Specification
            <select value={course} onChange={(e) => setCourse(e.currentTarget.value as Course)}>
              {courses.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        ) : (
          <label>
            Exam board
            <select ref={boardPicker} value={board} onChange={(e) => setBoard(e.currentTarget.value)}>
              {['All boards', ...available.map((b) => b.name)].map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
        )}
        {!mathsB && (
          <label>
            Exam tier
            <select value={tier} onChange={(e) => setTier(e.currentTarget.value as Tier)}>
              <option>Foundation</option>
              <option>Higher</option>
            </select>
          </label>
        )}
        <label>
          Year
          <select value={year} onChange={(e) => setYear(e.currentTarget.value as ExamYear)}>
            {(international ? internationalYears : years).map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        </label>
        {international ? (
          <label>
            Paper version
            <select
              value={variant}
              onChange={(e) => setRegional(e.currentTarget.value === 'Regional (R)')}
            >
              <option>Standard</option>
              <option>Regional (R)</option>
            </select>
          </label>
        ) : (
          <label>
            Paper type
            <select value={type} onChange={(e) => setType(e.currentTarget.value)}>
              <option>All papers</option>
              <option>Calculator</option>
              <option>Non-calculator</option>
            </select>
          </label>
        )}
      </div>
      <div class="paper-groups" aria-live="polite">
        {international ? (
          <section class="archive">
            <h2 tabIndex={-1}>Edexcel IGCSE {course}</h2>
            <p>
              June {year} · {!mathsB && tier + ' · '}
              {variant} · via {pmt}
            </p>
            {mathsB ? (
              <p class="series-note">{pmt} lists papers and mark schemes only for Maths B.</p>
            ) : (
              !internationalSeries[0].answer && (
                <AnswerShortcut
                  year={internationalYears.find((y) => igcse(y)[0].answer)}
                  select={setYear}
                />
              )
            )}
            <ul>
              {internationalSeries.map((item) => (
                <PaperRow key={item.code} item={item} context={igcseContext} />
              ))}
            </ul>
            <a class="board-archive" href={pmtIndex} target="_blank" rel="noopener noreferrer">
              {pmt} archive <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </section>
        ) : (
          visible.map(({ name, archive }) => {
            const series = examPapers(name, year, tier)
            const matchesType = (paper: Paper) => type === 'All papers' || type === paper.type
            const matches = series.filter(matchesType)
            return (
              <section key={name} class="archive">
                <h2 tabIndex={-1}>{name}</h2>
                <p>
                  June {year} · {tier}
                  {series[0]?.source === 'Maths Genie' && ' · via Maths Genie'}
                </p>
                {!matches.some((item) => item.answer) && (
                  <AnswerShortcut
                    year={years.find((y) =>
                      examPapers(name, y, tier).some((p) => p.answer && matchesType(p)),
                    )}
                    select={setYear}
                  />
                )}
                <ul>
                  {matches.map((item) => (
                    <PaperRow key={item.code} item={item} context={`${name} June ${year} ${tier}`} />
                  ))}
                </ul>
                {!matches.length && <p>No verified pair for this selection.</p>}
                {series.length < 3 && type !== 'Non-calculator' && (
                  <p class="series-note">
                    Some papers are missing because we couldn’t verify both files.
                  </p>
                )}
                <a class="board-archive" href={archive} target="_blank" rel="noopener noreferrer">
                  {name} archive <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </section>
            )
          })
        )}
        {!international && !visible.length && <p>No verified papers available for this board.</p>}
      </div>
    </>
  )
}
