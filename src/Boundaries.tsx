import { useState } from 'preact/hooks'
import { ArrowUpRight, Calculator, ChartNoAxesCombined, ListOrdered } from 'lucide-preact'
import { boardNames, type ExamBoard } from './timetables'
import { formats, resultFor, seriesFor, thresholds, typical, validMark, type Tier } from './boundaries'
import { CopyLink } from './CopyLink'
import { href } from './routes'
import './boundaries.css'

function percent(mark: number, total: number) {
  return Number((100 * mark / total).toFixed(1)) + '%'
}

function initialSelection(defaultBoard: ExamBoard, defaultTier: Tier) {
  const query = new URLSearchParams(globalThis.location?.search)
  const board = (Object.keys(boardNames) as ExamBoard[]).find(b => b === query.get('board')) ?? defaultBoard
  const regional = board === 'igcse' && query.get('variant') === 'regional'
  const tier = (['Foundation', 'Higher'] as const).find(t => t === query.get('tier')) ?? defaultTier
  const series = seriesFor(board, regional)
  const name = series.find(s => s.name === query.get('series'))?.name ?? series[0].name
  const grade = Number(query.get('grade'))
  const unavailable = !!query.get('series') && query.get('series') !== name
  return { board, regional, tier, name, grade, unavailable }
}

export function Boundaries({ defaultBoard, defaultTier }: { defaultBoard: ExamBoard; defaultTier: Tier }) {
  const [choice, setChoice] = useState(() => initialSelection(defaultBoard, defaultTier))
  const { board, tier, regional, name } = choice
  const { code, count, maximum } = formats[board]
  const total = maximum * count
  const [marks, setMarks] = useState<string[]>([])
  const series = seriesFor(board, regional)
  const current = series.find(s => s.name === name)!
  const limits = thresholds(current.rows, tier)
  const target = limits.findIndex(row => row.grade === choice.grade)
  const index = target < 0 ? (tier === 'Higher' ? 2 : 1) : target
  const grade = limits[index].grade
  const history = series.map(s => ({ name: s.name, marks: s.rows[tier][index] }))
  const { median, low, high } = typical(history.map(s => s.marks))
  const result = resultFor(board, limits, marks)
  const invalid = marks.some(m => m && !validMark(m, maximum))
  const params = new URLSearchParams({ board, tier, series: name, grade: String(grade) })
  if (regional) params.set('variant', 'regional')

  function change(patch: Partial<typeof choice>) {
    const updated = { ...choice, ...patch }
    const available = seriesFor(updated.board, updated.regional)
    updated.unavailable = !available.some(s => s.name === updated.name)
    if (updated.unavailable) updated.name = available[0].name
    setChoice(updated)
    setMarks([])
  }

  return (
    <div class="boundaries">
      <div class="share-row">
        <h1>Grade boundary explorer</h1>
        <CopyLink path={href('boundaries') + '?' + params} />
      </div>
      <p>Check a full set of past papers or see how many marks your target grade usually takes.</p>
      <div class="boundary-filters">
        <label>Exam board
          <select value={board} onChange={e => change({ board: e.currentTarget.value as ExamBoard, regional: false })}>
            {Object.entries(boardNames).map(([id, title]) => <option key={id} value={id}>{title}</option>)}
          </select>
        </label>
        <label>Tier
          <select value={tier} onChange={e => change({ tier: e.currentTarget.value as Tier, grade: 0 })}>
            <option>Foundation</option><option>Higher</option>
          </select>
        </label>
        {board === 'igcse' && (
          <label>Paper version
            <select value={regional ? 'regional' : 'standard'} onChange={e => change({ regional: e.currentTarget.value === 'regional' })}>
              <option value="standard">Standard</option><option value="regional">Regional (R)</option>
            </select>
          </label>
        )}
        <label>Exam series
          <select id="exam-series" value={name} onChange={e => change({ name: e.currentTarget.value })}>
            {series.map(s => <option key={s.name}>{s.name}</option>)}
          </select>
        </label>
      </div>
      {choice.unavailable && (
        <p role="status">We haven’t verified that series for this selection. Showing {name} instead. Check the date before entering marks.</p>
      )}
      <div class="boundary-grid">
        <section class="panel">
          <h2><Calculator aria-hidden="true" /> Your result</h2>
          <p>Enter all {count} marks from the same {name} {tier} set. Each paper is out of {maximum}.</p>
          <div class="paper-marks">
            {Array.from({ length: count }, (_, i) => (
              <label key={i}>Paper {i + 1}
                <input type="text" inputMode="numeric" autoComplete="off" placeholder="–" value={marks[i] ?? ''}
                  aria-invalid={!!marks[i] && !validMark(marks[i], maximum)}
                  aria-describedby="mark-feedback"
                  onInput={e => {
                    const next = Array.from({ length: count }, (_, j) => marks[j] ?? '')
                    next[i] = e.currentTarget.value
                    setMarks(next)
                  }} />
              </label>
            ))}
          </div>
          <div class="mark-result" id="mark-feedback" aria-live="polite" aria-atomic="true">
            {invalid ? <p>Enter whole numbers from 0 to {maximum} for each paper.</p> : result ? (
              <>
                <strong>{result.grade === 'U' ? 'U (ungraded)' : 'Grade ' + result.grade}</strong>
                <b>{result.total} / {total} marks · {percent(result.total, total)}</b>
                <p>{result.next
                  ? result.next.gap + (result.next.gap === 1 ? ' more mark' : ' more marks') + ' for grade ' + result.next.grade + '.'
                  : 'You reached the highest grade on this tier.'}</p>
              </>
            ) : <p>Your total, grade and distance to the next grade will appear here when all marks are in.</p>}
          </div>
          <div class="mark-actions">
            <p>Marks stay private and are left out of shared links.</p>
            {marks.some(Boolean) && <button class="text-button" onClick={() => setMarks([])}>Clear marks</button>}
          </div>
        </section>
        <section class="panel">
          <h2><ListOrdered aria-hidden="true" /> Official grade boundaries</h2>
          <p>{code} · {name} · {tier}{regional && ' · Regional (R)'}</p>
          <p>These minimum marks apply to the whole qualification. We don’t estimate grades for individual papers.</p>
          <table aria-label="Minimum marks for the full qualification">
            <thead><tr><th>Grade</th><th>Out of {total}</th><th>Approx. %</th></tr></thead>
            <tbody>
              {limits.map(row => (
                <tr key={row.grade} class={result?.grade === row.grade ? 'achieved' : ''}>
                  <th scope="row">{row.grade}</th><td>{row.marks}</td><td>{percent(row.marks, total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <a class="text-button" href={current.source} target="_blank" rel="noopener noreferrer">
            {board === 'aqa' ? 'AQA' : 'Pearson'} boundaries (PDF) <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </section>
      </div>
      <section class="panel boundary-history">
        <div class="share-row">
          <h2><ChartNoAxesCombined aria-hidden="true" /> How boundaries change</h2>
          <label>Target grade
            <select value={grade} onChange={e => setChoice({ ...choice, grade: Number(e.currentTarget.value) })}>
              {limits.map(row => <option key={row.grade} value={row.grade}>Grade {row.grade}</option>)}
            </select>
          </label>
        </div>
        <div class="typical">
          <div>
            <small>Typical grade {grade} boundary</small>
            <strong>{median} / {total} · {percent(median, total)}</strong>
          </div>
          <p>The median across {history.length} published {tier} series shown below{board === 'igcse' && (regional ? ' (regional)' : ' (standard)')}.
            {' '}The boundary ranged from {low} to {high} marks. Use this as a rough guide. Future boundaries can change.</p>
        </div>
        <p>Choose a series below to see all its grades. Changing series clears your marks.</p>
        <ul>
          {history.map(s => (
            <li key={s.name}>
              <button aria-pressed={name === s.name} onClick={() => {
                if (s.name !== name) change({ name: s.name })
                document.getElementById('exam-series')?.focus()
              }}>
                <span>{s.name}</span>
                <span class="track" aria-hidden="true"><i style={{ width: percent(s.marks, total) }} /></span>
                <b>{s.marks} marks</b>
                {percent(s.marks, total)}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
