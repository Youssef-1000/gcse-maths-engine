import { useEffect, useState } from 'preact/hooks'
import { ArrowUpRight, CalendarDays, ChevronDown, Sun } from 'lucide-preact'
import type { Level } from '../engine/index.ts'
import { dailyLinks, monthLengths } from './corbett-calendar'
import { levels } from './levels'
import { resources } from './resources'

const directory = resources.find((r) => r.type === 'daily')
const terms = resources.find((r) => r.type === 'terms' && r.provider === directory?.provider)
const months = monthLengths.map((_, index) =>
  new Date(2024, index, 1).toLocaleString('en-GB', { month: 'long' }),
)
type Day = { month: number; day: number }

function localDay(): Day {
  const now = new Date()
  return { month: now.getMonth() + 1, day: now.getDate() }
}

function useToday() {
  const [today, setToday] = useState(localDay)
  useEffect(() => {
    let timer: number
    function refresh() {
      clearTimeout(timer)
      setToday(localDay())
      const midnight = new Date().setHours(24, 0, 0, 0)
      timer = window.setTimeout(refresh, midnight - Date.now())
    }
    refresh()
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  return today
}

export function Daily({ level }: { level: Level }) {
  const today = useToday()
  const [selected, setSelected] = useState<Day | null>(null)
  const [expanded, setExpanded] = useState(false)
  const { month, day } = selected ?? today
  const links = dailyLinks(level, month, day)

  function choose(month: number, day: number) {
    // Clamp the day when switching from a longer month, including leap day.
    day = Math.min(day, monthLengths[month - 1])
    setSelected(day === today.day && month === today.month ? null : { month, day })
  }

  return (
    <div class="narrow daily">
      <div class="daily-label"><Sun size={19} aria-hidden="true" /> Daily warm-up</div>
      <h1>Corbettmaths 5-a-day</h1>
      {!directory || !terms ? (
        <p>Corbettmaths links are currently under review. Please check back later.</p>
      ) : (
        <>
          <p>
            A great resource for building confidence with five mixed maths questions a day.
            Try them on paper before checking your answers.
          </p>
          <section class="panel daily-sheet">
            <div class="row daily-header">
              <div class="daily-date" aria-live="polite" aria-atomic="true">
                <span class="badge"><CalendarDays aria-hidden="true" /></span>
                <div>
                  <small>{!selected && 'Today · '}{levels[level].name}</small>
                  <h2>{day} {months[month - 1]}</h2>
                </div>
              </div>
              <button
                class="text-button"
                aria-controls="other-days"
                aria-expanded={expanded}
                onClick={() => setExpanded(!expanded)}
              >
                Check other days <ChevronDown size={16} aria-hidden="true" />
              </button>
            </div>
            <div id="other-days" hidden={!expanded}>
              <div class="filters daily-filters">
                <label>
                  Month
                  <select value={month} onChange={(e) => choose(Number(e.currentTarget.value), day)}>
                    {months.map((name, i) => <option key={name} value={i + 1}>{name}</option>)}
                  </select>
                </label>
                <label>
                  Day
                  <select value={day} onChange={(e) => choose(month, Number(e.currentTarget.value))}>
                    {Array.from({ length: monthLengths[month - 1] }, (_, i) => (
                      <option key={i + 1} value={i + 1}>{i + 1}</option>
                    ))}
                  </select>
                </label>
                <button class="text-button" onClick={() => setSelected(null)}>Today</button>
              </div>
            </div>
            <div class="daily-links">
              <a class="button" href={links.worksheet} target="_blank" rel="noopener noreferrer">
                Open worksheet <ArrowUpRight size={19} aria-hidden="true" />
              </a>
              <a class="button" href={links.solutions} target="_blank" rel="noopener noreferrer">
                View solutions <ArrowUpRight size={19} aria-hidden="true" />
              </a>
            </div>
            <p>Both PDFs open on Corbettmaths in a new tab.</p>
          </section>
          <div class="daily-credit">
            Worksheets and solutions belong to{' '}
            <a href={directory.url} target="_blank" rel="noopener noreferrer">Corbettmaths</a>
            {' '}and are subject to their{' '}
            <a href={terms.url} target="_blank" rel="noopener noreferrer">Terms of Use</a>.
          </div>
        </>
      )}
    </div>
  )
}
