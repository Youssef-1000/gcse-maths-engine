import { useLayoutEffect, useRef, useState } from 'preact/hooks'
import { ArrowUpRight, Info, BookOpen } from 'lucide-preact'
import type { Level } from '../engine/index.ts'
import { edexcelPapers, edexcelSessions, sharedJuneYear } from './edexcel'
import { boards, examPapers, type Tier } from './exam-papers'
import { courses, internationalPapers, internationalYears, type Course } from './igcse'
import { pmt, pmtIndex, type ModelAnswer } from './model-answers'
import type { Study } from './state'
import { boardNames } from './timetables'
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

function PaperRow({ item, context, via }: { item: Paper; context: string; via?: string }) {
  const { number, code, type, paper, scheme, answer } = item
  const details = (type ? `${type} · ${code}` : code) + (via ? ` · via ${via}` : '')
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

const allYears = 'All years'

export function Papers({ level, study }: { level: Level; study?: Study }) {
  const boardPicker = useRef<HTMLSelectElement>(null)
  // Browsing another archive shouldn't change a student's countdown.
  const [international, setInternational] = useState(study?.board === 'igcse')
  const [course, setCourse] = useState<Course>(study?.course ?? 'Maths A')
  const [regional, setRegional] = useState(false)
  const [board, setBoard] = useState<string>(
    !study ? 'All boards' : study.board === 'aqa' ? 'AQA' : 'Pearson Edexcel',
  )
  const selected = international ? 'igcse' : board === 'AQA' ? 'aqa' : board === 'Pearson Edexcel' ? 'edexcel' : null
  const canSave = selected && (!international || !regional) &&
    (selected !== study?.board || (international && course !== study?.course))
  const initialTier = level >= 2 ? 'Higher' : 'Foundation'
  const [gcseTier, setGcseTier] = useState<Tier>(initialTier)
  const [igcseTier, setIgcseTier] = useState<Tier>(initialTier)
  // Switching level suggests a fresh tier without resetting the chosen exam or year.
  useLayoutEffect(() => {
    setGcseTier(initialTier)
    setIgcseTier(initialTier)
  }, [level])
  const tier = international ? igcseTier : gcseTier
  const setTier = international ? setIgcseTier : setGcseTier
  const [gcseYear, setGcseYear] = useState<string>(allYears)
  const [igcseYear, setIgcseYear] = useState<string>(allYears)
  const [season, setSeason] = useState('All series')
  const [type, setType] = useState('All papers')
  const visible = available.filter(({ name }) => board === 'All boards' || board === name)
  const requestedYear = international ? igcseYear : gcseYear
  const setYear = international ? setIgcseYear : setGcseYear
  const mathsB = international && course === 'Maths B'
  const variant = regional ? 'Regional (R)' : 'Standard'
  const showEdexcel = !international && visible.some(({ name }) => name === 'Pearson Edexcel')
  const sessions = edexcelSessions.filter((session) => {
    const june = sharedJuneYear(session)
    if (international) return june && internationalYears.includes(june)
    if (!showEdexcel) return !!june
    return season === 'All series' || session.startsWith(season)
  })
  const options = [...new Set(sessions.map((session) => session.slice(-4)))]
  const yearFilter = options.includes(requestedYear) ? requestedYear : allYears
  // Discard a hidden year when changing board or season, so it cannot reappear later.
  useLayoutEffect(() => {
    if (requestedYear !== yearFilter) setYear(yearFilter)
  }, [requestedYear, yearFilter, setYear])
  const selectedSessions = sessions.filter(
    (session) => yearFilter === allYears || session.endsWith(yearFilter),
  )
  const archives = international ? [{ name: pmt, archive: pmtIndex }] : visible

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
      <div class={'filters exam-filters' + (showEdexcel ? ' with-series' : '')}>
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
          <select value={yearFilter} onChange={(e) => setYear(e.currentTarget.value)}>
            <option>All years</option>
            {options.map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        </label>
        {showEdexcel && (
          <label>
            Exam series
            <select value={season} onChange={(e) => setSeason(e.currentTarget.value)}>
              <option>All series</option>
              <option value="June">Summer (June)</option>
              <option>November</option>
            </select>
          </label>
        )}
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
      {study && selected && canSave && (
        <button
          class="text-button"
          onClick={() => study.setBoard(selected, international ? course : study.course)}
        >
          Use {boardNames[selected]}{international && ' ' + course} for my countdown and revision
        </button>
      )}
      <div aria-live="polite">
        {selectedSessions.map((session) => {
          const year = sharedJuneYear(session)
          return (
            <section class="paper-year" key={session}>
              <h2>{session}</h2>
              <div class="paper-groups">
                {international && year ? (
                  <section class="archive">
                    <h3>Edexcel IGCSE {course}</h3>
                    <p>
                      {!mathsB && tier + ' · '}
                      {variant} · via {pmt}
                    </p>
                    <ul>
                      {internationalPapers(course, year, tier, regional).map((item) => (
                        <PaperRow
                          key={item.code}
                          item={item}
                          context={`Edexcel IGCSE ${course} June ${year} ${mathsB ? '' : tier} ${variant}`}
                        />
                      ))}
                    </ul>
                  </section>
                ) : (
                  visible.map(({ name }) => {
                    if (!year && name !== 'Pearson Edexcel') return null
                    const series =
                      name === 'Pearson Edexcel'
                        ? edexcelPapers(session, tier)
                        : year
                          ? examPapers(name, year, tier)
                          : []
                    const providers = [...new Set(series.map((item) => item.source))]

                    const matches = series.filter((p) => type === 'All papers' || type === p.type)
                    return (
                      <section key={name} class="archive">
                        <h3>{name}</h3>
                        <p>
                          {tier}
                          {providers.length === 1 && providers[0] !== name && ' · via ' + providers[0]}
                        </p>
                        <ul>
                          {matches.map((item) => (
                            <PaperRow
                              key={item.code}
                              item={item}
                              context={`${name} ${session} ${tier}`}
                              via={providers.length > 1 ? item.source : undefined}
                            />
                          ))}
                        </ul>
                        {!matches.length && <p>No verified pair for this selection.</p>}
                        {series.length < 3 && type !== 'Non-calculator' && (
                          <p class="series-note">
                            Some papers are missing because we couldn’t verify both files.
                          </p>
                        )}
                      </section>
                    )
                  })
                )}
              </div>
            </section>
          )
        })}
        {!archives.length && <p>No verified papers available for this board.</p>}
      </div>
      <div class="board-archives">
        {archives.map(({ name, archive }) => (
          <a key={name} class="board-archive" href={archive} target="_blank" rel="noopener noreferrer">
            {name} archive <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        ))}
      </div>
    </>
  )
}
