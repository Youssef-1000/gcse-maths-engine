import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks'
import {
  ChartNoAxesColumn,
  CircleHelp,
  Clock,
  Dices,
  Sparkles,
  Check,
  Moon,
  Trophy,
  ArrowRight,
  Star,
} from 'lucide-preact'
import { random } from '../engine/core'
import { challengeNumber } from '../engine/game-day'
import { modes, puzzle, shuffle, type Mode } from '../engine/connections/puzzles'
import {
  newRun,
  progress,
  submit,
  stats,
  resultText,
  colour,
  type Run,
} from '../engine/connections/play'
import { dayKey, nextMidnight, duration } from './game-clock'
import { load, persist, storageKey } from './connections/data'
import { href } from './sections'
import { BetaVote } from './BetaVote'
import { Modal } from './Modal'
import { Share } from './GameShare'
import logo from './assets/mark.svg'
import gems from './assets/connections.svg'
import './connections/style.css'

const sigils = [Star, Moon, Sparkles, Trophy]
const difficulty = ['First light', 'Orbit', 'Eclipse', 'Deep space']
function Timer({ start, date }: { start?: number; date?: string }) {
  const [now, set] = useState(Date.now)
  useEffect(() => {
    const id = setInterval(() => set(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <time>
      {date ? duration(nextMidnight(date) - now + 999, true) : duration(start ? now - start : 0)}
    </time>
  )
}

function TileLabel({ text }: { text: string }) {
  const parts = text.split('/')
  if (parts.length === 2 && !text.includes('=') && !text.includes(' ')) {
    return (
      <span class="mc-ratio">
        <span>{parts[0]}</span>
        <span class="mc-sr">/</span>
        <span>{parts[1]}</span>
      </span>
    )
  }
  // Give a long expression two lines at a mathematical boundary before
  // resorting to smaller type. Never break a number across rows.
  const units = text.match(/^([0-9.]+)([cdm]?m[²³]?)$/)
  const terms = text.split(',')
  if (text.length >= 8 || terms.length === 4 || text.includes('y')) {
    const boundary = units
      ? units[1].length
      : terms.length === 4
        ? terms.slice(0, 2).join(',').length + 1
        : text.indexOf('=')
    if (boundary > 0) {
      return (
        <span class="mc-split">
          {text.slice(0, boundary)}
          <span>{text.slice(boundary)}</span>
        </span>
      )
    }
  }
  return <span>{text}</span>
}

export function Connections() {
  const [motion, toggle] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [date, setDate] = useState(dayKey)
  const [mode, choose] = useState<Mode>(() =>
    new URLSearchParams(location.search).get('level') === 'higher' ? 'Higher' : 'Foundation',
  )
  useEffect(() => {
    const check = () => setDate(dayKey())
    const id = window.setTimeout(check, Math.max(1, nextMidnight(date) - Date.now()))
    window.addEventListener('focus', check)
    document.addEventListener('visibilitychange', check)
    return () => {
      clearTimeout(id)
      window.removeEventListener('focus', check)
      document.removeEventListener('visibilitychange', check)
    }
  }, [date])
  return (
    <div class="mc">
      <div class="mc-sky" aria-hidden="true">
        <div class="mc-aurora" />
        <div class="mc-stars" />
        <div class="mc-hills" />
        <div class="mc-shoot" />
      </div>
      <Board
        key={date + mode}
        date={date}
        mode={mode}
        motion={motion}
        toggle={toggle}
        change={(next) => {
          const url = new URL(location.href)
          if (next === 'Higher') url.searchParams.set('level', 'higher')
          else url.searchParams.delete('level')
          history.replaceState(history.state, '', url)
          choose(next)
        }}
      />
    </div>
  )
}

function Board({
  date,
  mode,
  change,
  motion,
  toggle,
}: {
  motion: boolean
  toggle: (on: boolean) => void
  date: string
  mode: Mode
  change: (m: Mode) => void
}) {
  const board = useMemo(() => puzzle(date, mode), [date, mode])
  const labels = board.groups.flatMap((g) => g.tiles)
  const read = () => load(mode, date, board.order)
  const [store, set] = useState(read)
  const { days, temporary } = store
  const run = store.run ?? newRun(board.order, 0)
  const { solved, lives } = progress(run)
  const results = stats(days, date)
  const done = run.ended !== undefined
  const won = solved.length === 4
  const [feedback, say] = useState('')
  const [screen, show] = useState<'help' | 'stats'>('help')
  const modal = useRef<HTMLDialogElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  const final = useRef<HTMLHeadingElement>(null)
  const before = useRef<Map<string, DOMRect>>(new Map())
  const [bad, shake] = useState(false)
  useEffect(() => {
    const update = (e: StorageEvent) => {
      if (e.key === storageKey(mode) || e.key === null) {
        set(read())
        say('')
      }
    }
    window.addEventListener('storage', update)
    return () => window.removeEventListener('storage', update)
  }, [mode, date])
  useLayoutEffect(() => {
    if (done) {
      window.scrollTo(0, 0)
      final.current?.focus({ preventScroll: true })
    }
  }, [done])
  const cells = () => Array.from(grid.current?.querySelectorAll<HTMLButtonElement>('.mc-tile') ?? [])
  // Maximise legibility per tile, including long algebra on small phones.
  useLayoutEffect(() => {
    if (done || !grid.current) return
    const resize = () => {
      const items = cells().map((el) => el.querySelector('span')!)
      for (const el of items) el.style.fontSize = ''
      const sizes = items.map((el) => {
        const scale = (el.parentElement!.clientWidth - 6) / el.scrollWidth
        return scale < 1 ? parseFloat(getComputedStyle(el).fontSize) * scale + 'px' : ''
      })
      items.forEach((el, i) => {
        el.style.fontSize = sizes[i]
      })
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(grid.current)
    return () => observer.disconnect()
  }, [done, solved.length])
  function measure() {
    before.current = new Map(cells().map((el) => [el.value, el.getBoundingClientRect()]))
  }
  useLayoutEffect(() => {
    if (!before.current.size) return
    for (const el of cells()) {
      const last = before.current.get(el.value)
      if (!last || !motion || !el.animate) continue
      const next = el.getBoundingClientRect()
      el.animate(
        [
          { transform: 'translate(' + (last.left - next.left) + 'px,' + (last.top - next.top) + 'px)' },
          { transform: 'none' },
        ],
        { duration: 420, easing: 'cubic-bezier(.18,.71,.18,1)' },
      )
    }
    before.current.clear()
  }, [run.order])
  function commit(next: Run) {
    const latest = read()
    if (latest.saved !== store.saved || dayKey() !== date) {
      set(latest)
      say('Progress updated.')
      return
    }
    set(persist(mode, date, days, next))
  }
  function select(id: number) {
    if (done) return
    if (run.selected.length === 4 && !run.selected.includes(id)) {
      say('Deselect a tile to swap it.')
      return
    }
    const selected = run.selected.includes(id)
      ? run.selected.filter((i) => i !== id)
      : [...run.selected, id]
    say('')
    shake(false)
    commit({ ...run, started: run.started || Date.now(), selected })
  }
  function mix() {
    shake(false)
    const order = shuffle(run.order, random(Math.floor(Math.random() * 2 ** 32)))
    if (order.every((id, i) => id === run.order[i])) order.push(order.shift()!)
    measure()
    say('')
    commit({ ...run, order })
  }
  function guess() {
    const next = submit(run, Date.now())
    if (next.run === run) {
      say(next.message)
      return
    }
    const good = run.order.length !== next.run.order.length
    if (good) measure()
    else shake(true)
    say(good ? next.message + ' ' + board.groups[colour(run.selected[0])].name : next.message)
    commit(next.run)
    if (next.run.ended === undefined)
      requestAnimationFrame(() => cells()[0]?.focus({ preventScroll: true }))
  }
  function open(which: typeof screen) {
    show(which)
    modal.current?.showModal()
  }
  function result(i: number) {
    const group = board.groups[i],
      Icon = sigils[i]
    return (
      <div key={i} class={'mc-solved mc-' + i}>
        <Icon size={21} aria-hidden="true" />
        <div>
          <strong>{group.name}</strong>
          <small>{group.tiles.join(' · ')}</small>
        </div>
        {solved.includes(i) && <Check size={18} aria-label="Found" />}
      </div>
    )
  }
  const time = duration((run.ended ?? 0) - run.started)
  return (
    <div class={'mc-body' + (motion ? '' : ' mc-still')}>
      <div class="mc-top">
        <a href={href('home')} aria-label="SpawnPoint Maths home">
          <img src={logo} alt="" />
          <span>
            SpawnPoint <b>Maths</b>
          </span>
        </a>
        <BetaVote compact />
        <div class="mc-tools">
          <button aria-label="How to play" title="How to play" onClick={() => open('help')}>
            <CircleHelp />
          </button>
          <button aria-label="Statistics" title="Statistics" onClick={() => open('stats')}>
            <ChartNoAxesColumn />
          </button>
        </div>
      </div>
      <div class="mc-wrap">
        <div class="mc-title">
          <img src={gems} alt="" />
          <div>
            <p>Daily #{challengeNumber(date)}</p>
            <h1>
              Maths <span>Connections</span>
            </h1>
          </div>
        </div>
        <div class="mc-mode" role="group" aria-label="Difficulty">
          {modes.map((m) => (
            <button
              key={m}
              aria-pressed={m === mode}
              onClick={() => {
                if (m !== mode) change(m)
              }}
            >
              {m}
            </button>
          ))}
        </div>
        {temporary && <p role="status">Storage unavailable. Progress lasts for this visit only.</p>}
        {!done ? (
          <section class="mc-stage">
            <h2>Find four groups of four</h2>
            <p class="mc-clue">{board.clue}</p>
            <div class="mc-bar">
              <span aria-label={lives + ' mistakes left'}>
                Mistakes left{' '}
                {Array.from({ length: 4 }, (_, i) => (
                  <i key={i} class={i < lives ? 'lit' : ''} />
                ))}
              </span>
              <span>
                <Clock size={15} />
                <Timer start={run.started} />
              </span>
            </div>
            <div class={'mc-grid' + (bad ? ' mc-miss' : '')} ref={grid}>
              {solved.map(result)}
              {run.order.map((i) => {
                const selected = run.selected.includes(i)
                const text = labels[i]
                return (
                  <button
                    key={'tile' + i}
                    value={i}
                    aria-pressed={selected}
                    onClick={() => select(i)}
                    class={
                      'mc-tile' +
                      (text.length >= 9 ? ' mc-long' : text.length >= 6 ? ' mc-mid' : '') +
                      (run.guesses.at(-1)?.includes(i) ? ' mc-recent' : '')
                    }
                  >
                    <TileLabel text={text} />
                    {selected && <Check aria-hidden="true" size={14} />}
                  </button>
                )
              })}
            </div>
            <div class="mc-info" role="status">
              {feedback ||
                (run.selected.length
                  ? run.selected.length + ' of 4 selected'
                  : 'Select four tiles that belong together.')}
            </div>
            <div class="mc-actions">
              <button onClick={mix}>
                <Dices size={18} />
                Shuffle
              </button>
              <button
                disabled={!run.selected.length}
                onClick={() => {
                  say('')
                  commit({ ...run, selected: [] })
                }}
              >
                Deselect
              </button>
              <button class="mc-primary" disabled={run.selected.length !== 4} onClick={guess}>
                Submit
                <ArrowRight size={18} />
              </button>
            </div>
          </section>
        ) : (
          <section class="mc-stage mc-end">
            <h2 tabIndex={-1} ref={final}>
              {won ? (lives === 4 ? 'Perfect connections!' : 'All four connected!') : 'Out of mistakes'}
            </h2>
            <p>
              {solved.length}/4 groups · {time} · {results.streak}-day streak
            </p>
            <div class="mc-pattern" aria-label="Your guesses">
              {run.guesses.map((guess, k) => (
                <div key={k}>
                  {guess.map((id) => (
                    <span key={id} class={'mc-' + colour(id)}>
                      {colour(id) + 1}
                    </span>
                  ))}
                </div>
              ))}
            </div>
            <Share text={resultText(run, mode, date, results.streak, time)} />
            <p>
              Next puzzle in <Timer date={date} />
            </p>
            <h3>How they connect</h3>
            {board.groups.map((g, i) => (
              <div key={i} class="mc-reason">
                {result(i)}
                <p>{g.reason}</p>
              </div>
            ))}
          </section>
        )}
        <p class="mc-foot">One puzzle per level · New at midnight UK time</p>
      </div>
      <Modal dialogRef={modal} title={screen === 'help' ? 'How to play' : mode + ' statistics'}>
        {screen === 'help' ? (
          <div class="mc-guide">
            <p>
              Choose four tiles with a hidden mathematical link, then press Submit. A correct group
              lights up and stays together.
            </p>
            <p>
              Some tiles fit several patterns. Look for four groups that use every tile once. “One away!”
              means three tiles belong together. The fourth mistake ends your game.
            </p>
            <p>
              Foundation is aimed at around grade 5. Higher adds harder algebra, graphs and exact values.
              You can play both daily puzzles. Each has its own streak and timer, starting with your
              first selection.
            </p>
            <p>The four colours run from the simplest link to the trickiest.</p>
            <div class="mc-key">
              {difficulty.map((v, i) => (
                <span key={v} class={'mc-' + i}>
                  {i + 1} · {v}
                </span>
              ))}
            </div>
            <button
              class="mc-primary"
              role="switch"
              aria-checked={motion}
              onClick={() => toggle(!motion)}
            >
              Animation {motion ? 'on' : 'off'}
            </button>
          </div>
        ) : (
          <>
            <dl class="mc-stats">
              {[
                ['Played', results.played],
                ['Won', results.wins],
                ['Perfect', results.perfect],
                ['Day streak', results.streak],
                ['Best streak', results.longest],
                [
                  'Win rate',
                  results.played ? Math.round((results.wins / results.played) * 100) + '%' : '–',
                ],
              ].map(([label, n]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{n}</dd>
                </div>
              ))}
            </dl>
            <p>Consecutive daily wins build your streak. These results stay on this browser.</p>
          </>
        )}
      </Modal>
    </div>
  )
}
