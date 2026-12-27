import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import { CalendarDays, ChartNoAxesColumn, CircleHelp, Flame, Repeat2, SlidersHorizontal, ArrowRight } from 'lucide-preact'
import { daily, practice, type Challenge } from '../engine/forge/challenge'
import { families } from '../engine/forge/families'
import type { Difficulty } from '../engine/forge/types'
import { BetaVote } from './BetaVote'
import { Modal } from './Modal'
import { Board } from './forge/Board'
import { Stats, Guide } from './forge/Stats'
import { add, dailyStats, freshRun, key, loadBook, newBook, result, score, writeBook, type Book, type Run } from './forge/history'
import { ukDate } from './timetables'
import logo from './assets/forge.svg'
import './forge/forge.css'

const today = () => ukDate(new Date())
const difficulties: Difficulty[] = ['Starter', 'Core', 'Stretch']
const descriptions = {
  Starter: 'Build confidence with everyday problems and one unknown.',
  Core: 'Connect several clues, percentages and changing quantities.',
  Stretch: 'Try quadratic models, simultaneous equations and work rates.',
}

function setup(level: Difficulty, id: string, previous: Challenge) {
  return practice(level, id, previous, Math.floor(Math.random() * 2 ** 32))
}

export function EquationForge() {
  const [storage, setStorage] = useState(() => loadBook(today()))
  const { book, temporary } = storage
  const [practising, setPractising] = useState(false)
  const [training, setTraining] = useState<Challenge>()
  const [trainingRun, setTrainingRun] = useState(freshRun)
  const [level, setLevel] = useState<Difficulty>('Starter')
  const [topic, setTopic] = useState('')
  const [editing, setEditing] = useState(false)
  const modal = useRef<HTMLDialogElement>(null)
  const [dialog, setDialog] = useState<'help' | 'stats'>('help')
  const [opened, setOpened] = useState(0)
  const board = useRef<HTMLDivElement>(null)
  const shared = useMemo(() => daily(book.date), [book.date])
  const challenge = practising && training ? training : shared
  const run = practising ? trainingRun : book.today
  const selecting = practising && (editing || !training)
  function persist(b: Book) {
    setStorage({ book: b, temporary: !writeBook(b) })
  }
  useEffect(() => {
    function refresh() {
      if (today() !== book.date) setStorage(loadBook(today()))
    }
    function sync(event: StorageEvent) {
      if (event.key === key || event.key === null) setStorage(loadBook(today()))
    }
    // Test tomorrow's offset, since the clocks can change during today.
    const midnightUTC = Date.parse(book.date) + 86_400_000
    const bst = ukDate(new Date(midnightUTC - 3_600_000)) !== book.date
    const midnight = midnightUTC - (bst ? 3_600_000 : 0)
    const timer = window.setTimeout(refresh, Math.max(1, midnight - Date.now()))
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('focus', refresh)
    window.addEventListener('storage', sync)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('focus', refresh)
      window.removeEventListener('storage', sync)
    }
  }, [book.date])

  function save(next: Run) {
    const current = loadBook(today())
    const b = current.book
    if (practising) {
      setTrainingRun(next)
      if (next.stage === 4) persist({ ...b, practice: add(b.practice, result(next)) })
      return
    }
    // A returning tab may be looking at yesterday or an already completed puzzle.
    if (b.date !== book.date || b.today.stage === 4) {
      setStorage(current)
      return
    }
    const days = next.stage === 4 ? { ...b.days, [b.date]: result(next) } : b.days
    persist({ ...b, days, today: next })
  }

  function begin(nextLevel: Difficulty, id: string) {
    setTraining(setup(nextLevel, id, challenge))
    setTrainingRun(freshRun())
    setLevel(nextLevel)
    setTopic(id)
    setPractising(true)
    setEditing(false)
    requestAnimationFrame(() => {
      board.current?.querySelector<HTMLElement>('.ef-round h2')?.focus({ preventScroll: true })
      board.current?.scrollIntoView({ block: 'start' })
    })
  }
  function show(which: 'help' | 'stats') {
    setDialog(which)
    setOpened(n => n + 1)
    modal.current?.showModal()
  }
  return (
    <div class="ef">
      <div class="ef-top">
        <div class="ef-brand">
          <h1><img src={logo} alt="" />Equation <span>Forge</span></h1>
          <BetaVote compact />
        </div>
        <div class="ef-switch" role="group" aria-label="Game mode">
          <button aria-pressed={!practising} onClick={() => setPractising(false)}>
            <CalendarDays size={17} aria-hidden="true" />Daily
          </button>
          <button aria-pressed={practising} onClick={() => setPractising(true)}>
            <Repeat2 size={17} aria-hidden="true" />Practice
          </button>
        </div>
        <div class="ef-tools">
          <button onClick={() => show('help')} aria-label="How to play" title="How to play">
            <CircleHelp size={20} aria-hidden="true" /><span>How to play</span>
          </button>
          <button onClick={() => show('stats')} aria-label="Game statistics" title="Game statistics">
            <ChartNoAxesColumn size={20} aria-hidden="true" /><span>Statistics</span>
          </button>
        </div>
      </div>
      {temporary && <p class="ef-warning" role="status">Storage is unavailable. Progress lasts for this visit only.</p>}
      <div ref={board} class="ef-body">
        {selecting ? (
          <section class="ef-setup">
            <h2>Choose your practice</h2>
            <p>Unlimited puzzles. Your daily score stays separate.</p>
            <div class="ef-difficulties">
              {difficulties.map((d, i) => <button key={d} aria-pressed={level === d}
                onClick={() => { setLevel(d); setTopic('') }}>
                <span>{Array.from({ length: i + 1 }, (_, n) => <Flame key={n} size={19} aria-hidden="true" />)}</span>
                <b>{d}</b>{descriptions[d]}
              </button>)}
            </div>
            <label>Puzzle type
              <select value={topic} onChange={e => setTopic(e.currentTarget.value)}>
                <option value="">Mixed topics</option>
                {families.filter(f => f.difficulty === level).map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </label>
            <button class="ef-action" onClick={() => begin(level, topic)}>Start practice <ArrowRight size={18} /></button>
            {training && <button class="text-button" onClick={() => setEditing(false)}>Resume previous puzzle</button>}
          </section>
        ) : (
          <>
            <Board key={practising ? 'training-' + challenge.seed : book.date} challenge={challenge}
              date={practising ? undefined : book.date} run={run} save={save}
              streak={!practising && run.stage === 4 ? dailyStats(book).current : 0}
              next={similar => begin(challenge.puzzle.difficulty, similar ? challenge.puzzle.family : '')} />
            <div class={run.stage === 4 ? 'ef-bottom ef-complete' : 'ef-bottom'}>
              {run.stage < 4 && (
                <button onClick={() => show('help')} title="How scoring works" class="ef-score">
                  <Flame size={18} aria-hidden="true" />{score(run)} / 100 <span>points</span>
                </button>
              )}
              {practising
                ? <button class="text-button" onClick={() => {
                  setLevel(challenge.puzzle.difficulty)
                  setTopic(challenge.puzzle.family)
                  setEditing(true)
                }}><SlidersHorizontal size={17} />Change practice</button>
                : run.stage < 4 && <span>New game at midnight UK time</span>}
            </div>
          </>
        )}
      </div>
      <Modal title={dialog === 'help' ? 'How to play' : 'Game statistics'} dialogRef={modal}>
        {dialog === 'help' ? <Guide /> : <Stats key={opened} book={book} reset={() => persist({ ...newBook(book.date), today: book.today })} />}
      </Modal>
    </div>
  )
}
