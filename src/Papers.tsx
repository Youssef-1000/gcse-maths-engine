import { useRef, useState } from 'preact/hooks'
import { ArrowUpRight, Info } from 'lucide-preact'
import type { Level } from '../engine/index.ts'
import { boards, examPapers, years, type ExamYear, type Tier } from './exam-papers'
import { resources } from './resources'

const available = boards.flatMap((name) => {
  const resource = resources.find((r) => r.type === 'papers' && r.provider === name)
  return resource ? [{ name, archive: resource.url }] : []
})

export function Papers({ level }: { level: Level }) {
  const boardPicker = useRef<HTMLSelectElement>(null)
  const [board, setBoard] = useState('All boards')
  const [tier, setTier] = useState<Tier>(level >= 2 ? 'Higher' : 'Foundation')
  const [year, setYear] = useState<ExamYear>(years[0])
  const [type, setType] = useState('All papers')
  const visible = available.filter(({ name }) => board === 'All boards' || board === name)

  return (
    <>
      <h1>Exam practice</h1>
      <p>Choose a past paper or its mark scheme. Each PDF opens in a new tab.</p>
      <p class="board-tip">
        <Info size={19} aria-hidden="true" />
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
      </p>
      <div class="filters exam-filters">
        <label>
          Exam board
          <select ref={boardPicker} value={board} onChange={(e) => setBoard(e.currentTarget.value)}>
            {['All boards', ...available.map((b) => b.name)].map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label>
          Exam tier
          <select value={tier} onChange={(e) => setTier(e.currentTarget.value as Tier)}>
            <option>Foundation</option>
            <option>Higher</option>
          </select>
        </label>
        <label>
          Year
          <select value={year} onChange={(e) => setYear(e.currentTarget.value as ExamYear)}>
            {years.map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        </label>
        <label>
          Paper type
          <select value={type} onChange={(e) => setType(e.currentTarget.value)}>
            <option>All papers</option>
            <option>Calculator</option>
            <option>Non-calculator</option>
          </select>
        </label>
      </div>
      <div class="paper-groups" aria-live="polite">
        {visible.map(({ name, archive }) => {
          const series = examPapers(name, year, tier)
          const matches = series.filter((p) => type === 'All papers' || type === p.type)
          return (
            <section key={name} class="archive">
              <h2>{name}</h2>
              <p>
                June {year} · {tier}
                {series[0]?.source === 'Maths Genie' && ' · via Maths Genie'}
              </p>
              <ul>
                {matches.map(({ number, code, type, paper, scheme }) => {
                  const context = `${name} June ${year} ${tier}`
                  return (
                    <li key={code}>
                      <a
                        class="paper-link"
                        href={paper}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Paper ${number} ${type} · ${code}, ${context}`}
                      >
                        <strong>
                          Paper {number} <ArrowUpRight size={17} aria-hidden="true" />
                        </strong>
                        <span>
                          {type} · {code}
                        </span>
                      </a>
                      <a
                        class="scheme-link"
                        href={scheme}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Mark scheme for Paper ${number}, ${context} ${code}`}
                      >
                        Mark scheme <ArrowUpRight size={15} aria-hidden="true" />
                      </a>
                    </li>
                  )
                })}
              </ul>
              {!matches.length && <p>No verified pair for this selection.</p>}
              {series.length < 3 && type !== 'Non-calculator' && (
                <p class="series-note">Some papers are missing because we couldn’t verify both files.</p>
              )}
              <a class="board-archive" href={archive} target="_blank" rel="noopener noreferrer">
                {name} archive <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </section>
          )
        })}
        {!visible.length && <p>No verified papers available for this board.</p>}
      </div>
    </>
  )
}
