import { useEffect, useMemo, useRef, useState } from 'preact/hooks'
import { ChartNoAxesColumn, CircleHelp, Flame } from 'lucide-preact'
import { daily } from '../engine/forge/challenge'
import { BetaVote } from './BetaVote'
import { Modal } from './Modal'
import { Board } from './forge/Board'
import { Stats, Guide } from './forge/Stats'
import { dailyStats, key, loadBook, newBook, result, score, writeBook, type Book, type Run } from './forge/history'
import { dayKey as today, nextMidnight } from './game-clock'
import logo from './assets/forge.svg'
import './forge/forge.css'

export function EquationForge() {
  const [storage, setStorage] = useState(() => loadBook(today()))
  const { book, temporary } = storage
  const modal = useRef<HTMLDialogElement>(null)
  const [dialog, setDialog] = useState<'help' | 'stats'>('help')
  const [opened, setOpened] = useState(0)
  const challenge = useMemo(() => daily(book.date), [book.date])
  const run = book.today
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
    const timer = window.setTimeout(refresh, Math.max(1, nextMidnight(book.date) - Date.now()))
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
    // A returning tab may be looking at yesterday or an already completed puzzle.
    if (b.date !== book.date || b.today.stage === 4) {
      setStorage(current)
      return
    }
    const days = next.stage === 4 ? { ...b.days, [b.date]: result(next) } : b.days
    persist({ ...b, days, today: next })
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
        <div class="ef-tools">
          <button onClick={() => show('help')} aria-label="How to play" title="How to play">
            <CircleHelp size={20} aria-hidden="true" /><span>How to play</span>
          </button>
          <button onClick={() => show('stats')} aria-label="Challenge statistics" title="Challenge statistics">
            <ChartNoAxesColumn size={20} aria-hidden="true" /><span>Statistics</span>
          </button>
        </div>
      </div>
      {temporary && <p class="ef-warning" role="status">Storage is unavailable. Progress lasts for this visit only.</p>}
      <div class="ef-body">
        <Board key={book.date} challenge={challenge} date={book.date} run={run} save={save}
          streak={run.stage === 4 ? dailyStats(book).current : 0} />
        {run.stage < 4 && <div class="ef-bottom">
          <button onClick={() => show('help')} title="How scoring works" class="ef-score">
            <Flame size={18} aria-hidden="true" />{score(run)} / 100 <span>points</span>
          </button>
          <span>New challenge at midnight UK time</span>
        </div>}
      </div>
      <Modal title={dialog === 'help' ? 'How to play' : 'Challenge statistics'} dialogRef={modal}>
        {dialog === 'help' ? <Guide /> : <Stats key={opened} book={book} reset={() => persist({ ...newBook(book.date), today: book.today, practice: book.practice })} />}
      </Modal>
    </div>
  )
}
