import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks'
import { Check, Crown, Heart, HeartCrack, LockKeyhole, Play, Settings2, Trophy, Volume2, VolumeX } from 'lucide-preact'
import { mark } from '../engine/gauntlet/mark'
import { dailyQuestions } from '../engine/gauntlet/questions'
import { BetaVote } from './BetaVote'
import { Modal } from './Modal'
import { href } from './sections'
import markIcon from './assets/mark.svg'
import crown from './assets/gauntlet.svg'
import { Arena, type Phase } from './gauntlet/Arena'
import { effects } from './gauntlet/audio'
import { Challenge } from './gauntlet/Challenge'
import { Practice, Review, Statistics, formatHelp } from './gauntlet/Review'
import { Result, Timer } from './gauntlet/Result'
import { accents, challengeNumber, dayKey, lives, nextMidnight, reached, record, respond, start, worlds } from './gauntlet/run'
import { historyKey, load, mathsOnly, preferences, prefsKey, save, type Prefs } from './gauntlet/storage'
import './gauntlet/game.css'

export function Gauntlet() {
  const [date, setDate] = useState(dayKey)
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
  return <DailyGame key={date} date={date} />
}

const dialogs = {
  settings: 'Game settings', stats: 'Your Gauntlet', review: 'Worked solutions',
  practice: 'Try similar questions', map: 'Your journey',
}
type Dialog = keyof typeof dialogs
const advancing: Partial<Record<Phase, [Phase, number]>> = {
  hit: ['enter', 620], enter: ['ready', 1070], miss: ['ready', 460],
  fall: ['ready', 1250], win: ['ready', 2300],
}

function DailyGame({ date }: { date: string }) {
  const questions = useMemo(() => dailyQuestions(date), [date])
  const [store, setStore] = useState(load)
  const [prefs, setPrefs] = useState(preferences)
  const [phase, setPhase] = useState<Phase>('ready')
  const [invalid, setInvalid] = useState('')
  const [dialog, setDialog] = useState<Dialog | null>(null)
  const [selected, select] = useState(0)
  const [opening, setOpening] = useState(0)
  const ref = useRef<HTMLDialogElement>(null)
  const audio = useMemo(effects, [])
  const { history, temporary } = store
  const run = history[date]
  const hearts = run ? lives(run) : 3
  const last = hearts === 1 && !run?.ended
  const cleared = run?.cleared ?? 0
  const grade = phase === 'hit' ? cleared : run ? reached(run) : 1
  const question = questions[grade - 1]
  const finished = !!run?.ended
  const results = finished && phase === 'ready'
  const won = cleared === 9
  const explore = dialog === 'map' && selected <= cleared && !finished
  const scene = explore ? selected + 1 : grade
  const stats = useMemo(() => results || dialog === 'stats' ? record(history, date) : null, [history, date, results, dialog])

  useEffect(() => {
    const element = ref.current!
    const close = () => { if (!element.open) setDialog(null) }
    element.addEventListener('close', close)
    return () => element.removeEventListener('close', close)
  }, [])

  useEffect(() => {
    function refresh(e: StorageEvent) {
      if (e.key !== historyKey && e.key !== null) return
      if (ref.current?.open) ref.current.close()
      setStore(load())
      setPhase('ready')
      setInvalid('')
    }
    window.addEventListener('storage', refresh)
    return () => {
      audio.close()
      window.removeEventListener('storage', refresh)
    }
  }, [audio])

  useEffect(() => {
    const next = advancing[phase]
    if (!next) return
    const id = window.setTimeout(() => setPhase(phase === 'hit' && won ? 'win' : next[0]), prefs.motion ? next[1] : 70)
    return () => clearTimeout(id)
  }, [phase, prefs.motion, won])
  useEffect(() => {
    if (!last || !prefs.sound) return
    const id = setInterval(() => {
      if (!document.hidden && !ref.current?.open) audio.heartbeat()
    }, 2150)
    return () => clearInterval(id)
  }, [last, prefs.sound, audio])

  useLayoutEffect(() => {
    if (phase === 'enter' || results) window.scrollTo(0, 0)
    if (results) document.querySelector<HTMLElement>('.g-result h2')?.focus({ preventScroll: true })
  }, [phase, results])

  function toggle(key: keyof Prefs) {
    const next = { ...prefs, [key]: !prefs[key] }
    setPrefs(next)
    if (key === 'sound') next.sound ? audio.wake() : audio.close()
    try { localStorage.setItem(prefsKey, JSON.stringify(next)) } catch { /* Optional preferences. */ }
  }

  function show(which: Dialog, index = grade - 1) {
    setDialog(which)
    select(index)
    setOpening(n => n + 1)
    if (!ref.current?.open) ref.current?.showModal()
    ref.current?.scrollTo(0, 0)
  }
  function begin() {
    if (dayKey() !== date) return
    if (prefs.sound) audio.wake()
    const { history } = load()
    if (history[date]) { setStore(load()); return }
    setStore(save(history, date, start(questions, Date.now())))
  }

  // Read the latest state before committing a guess. A stale tab must never
  // replace a completed run or apply an old answer to a newly unlocked grade.
  function current() {
    if (dayKey() !== date || !run || finished || !['ready', 'miss'].includes(phase)) return
    const latest = load()
    const other = latest.history[date]
    if (!other || other.ended || other.cleared !== cleared || lives(other) !== hearts) {
      setStore(latest)
      return
    }
    return latest.history
  }
  function edit(value: string) {
    const history = current()
    if (!history) return
    setInvalid('')
    const saved = save(history, date, { ...run, draft: mathsOnly(value) ? value : '' })
    setStore(mathsOnly(value) ? saved : { ...saved, history: { ...history, [date]: { ...run, draft: value } } })
  }
  function submit() {
    const history = current()
    if (!history) return
    const verdict = mark(question, run.draft)
    if (verdict === 'invalid') {
      setInvalid(formatHelp(question))
      return
    }
    setInvalid('')
    const next = respond(run, run.draft, verdict, Date.now())
    setStore(save(history, date, next))
    const cue = next.cleared === 9 ? 'win' : !lives(next) ? 'fall' : verdict === 'correct' ? 'hit' : 'miss'
    if (prefs.sound) { audio.wake(); audio.play(cue) }
    setPhase(cue === 'win' ? 'hit' : cue)
  }
  function focusGrade(i: number) {
    if (phase !== 'ready' && phase !== 'miss') return
    if (results && i < grade) show('review', i)
    else show('map', i)
  }

  return (
    <div class={['g-game', 'g-' + phase, !prefs.motion && 'g-still', last && 'g-last',
      finished && !won && 'g-over', won && 'g-won', explore && 'g-explore', !run && 'g-intro', results && 'g-finished'].filter(Boolean).join(' ')}
      style={{ '--glow': accents[scene - 1] }}>
      <Arena grade={scene} motion={prefs.motion} last={last} won={won && phase !== 'hit'} lost={finished && !won} phase={phase} />
      <div class="g-shade" />
      <div class="g-top">
        <a class="g-home" href={href('home')} aria-label="SpawnPoint Maths home">
          <img width="35" height="38" alt="" src={markIcon} /><span>SpawnPoint <b>Maths</b></span>
        </a>
        <BetaVote compact />
        <div class="g-meta">
          <b>Daily #{challengeNumber(date)}</b>
          {run && <span>Grade {grade}</span>}
          {run && prefs.timer && !finished && <Timer run={run} />}
        </div>
        <div class="g-lives" aria-label={hearts + ' lives left'} role="img">
          {[0, 1, 2].map(i => {
            const cracked = (phase === 'miss' || phase === 'fall') && i === hearts
            return <span key={i} class={cracked ? 'broken' : i < hearts ? 'full' : 'empty'}>
              {cracked ? <HeartCrack /> : <Heart />}
            </span>
          })}
        </div>
        <div class="g-controls">
          <button class="g-icon" onClick={() => toggle('sound')} aria-label="Sound" title="Sound" aria-pressed={prefs.sound}>
            {prefs.sound ? <Volume2 /> : <VolumeX />}
          </button>
          <button class="g-icon" aria-label="Statistics and achievements" title="Statistics and achievements" onClick={() => show('stats')}><Trophy /></button>
          <button class="g-icon" aria-label="Settings" title="Settings" onClick={() => show('settings')}><Settings2 /></button>
        </div>
      </div>
      <div role="status" class="g-sr">
        {phase === 'hit' ? 'Correct!' : phase === 'miss' ? 'Incorrect. ' + hearts + ' lives left.' : ''}
        {run && !finished && ' Grade ' + grade + '. ' + worlds[grade - 1] + '. ' + question.prompt + ' ' + (question.formula ?? '')}
      </div>
      {temporary && <p class="g-warning">Storage is unavailable. Progress lasts for this visit only.</p>}
      <div class="g-main">
        {!run ? <div class="g-start">
          <img src={crown} class="g-crown" alt="" />
          <h1>Grade 9 <span>Gauntlet</span></h1>
          <p>9 levels. 3 lives. Can you reach Grade 9?</p>
          <button class="g-primary" onClick={begin}><Play fill="currentColor" size={21} /> Start today’s run</button>
          <p class="g-rule">One run a day · No calculator</p>
          <button class="g-help" onClick={() => show('settings')}>How to play</button>
        </div> : <>
          <h1 class="g-sr">Grade 9 Gauntlet</h1>
          {results && stats ? <Result run={run} date={date} stats={stats} q={question}
            review={i => show('review', i)} practice={() => show('practice')} />
          : phase === 'enter' || phase === 'win' || phase === 'fall' ? (
            <div class="g-reveal" key={grade}>
              {won && <img src={crown} class="g-crown" alt="" />}
              <span>{won ? '9/9 grades completed' : 'Grade ' + grade}</span>
              <strong>{won ? 'Gauntlet conquered' : phase === 'fall' ? 'Game over' : worlds[grade - 1]}</strong>
            </div>
          ) : <Challenge key={grade} q={question} previous={run.misses[grade - 1]} phase={phase}
            last={last} draft={run.draft} invalid={invalid} onSubmit={submit} onEdit={edit}
            keypad={prefs.keys} onToggle={() => toggle('keys')} />}
        </>}
      </div>
      <div class="g-road" role="group" aria-label="Grade progress" style={{ '--distance': Math.min(1, cleared / 8) * 100 + '%' }}>
        {worlds.map((name, i) => {
          const passed = i < cleared
          const active = !passed && i + 1 === grade
          const status = passed ? 'Completed' : active ? finished ? 'Eliminated' : run ? 'Current' : 'Start' : 'Locked'
          return <button key={name} onClick={() => focusGrade(i)} class={passed ? 'passed' : active ? 'current' : ''}
            aria-label={'Grade ' + (i + 1) + ', ' + name + ', ' + status} title={name + ' · ' + status}
            disabled={phase !== 'ready' && phase !== 'miss'} aria-current={active ? 'step' : undefined}>
            <span>{i === 8 ? <Crown size={22} /> : i + 1}</span>
            {passed ? <Check /> : !active && i !== 8 && <LockKeyhole />}
          </button>
        })}
      </div>
      <Modal dialogRef={ref} title={dialog ? dialogs[dialog] : 'Grade 9 Gauntlet'}>
        <div class="g-dialog" key={opening}>
          {dialog === 'settings' && <>
            <h3>How to play</h3>
            <p>Everyone gets the same nine non-calculator questions. Solve the current one to advance. A wrong answer costs one heart. Invalid input is free.</p>
            <p>There’s one run per UK day. Your timer keeps running when you leave. Review your working after the run. These levels are a rough guide to difficulty. They can’t predict your GCSE grade.</p>
            <p>Tap an unlocked grade to see its world. After your run, tap it to review the solution.</p>
            {(['sound', 'timer', 'keys', 'motion'] as const).map((key, i) => (
              <button key={key} role="switch" aria-checked={prefs[key]} onClick={() => toggle(key)}>
                {['Sound effects', 'Show timer', 'Maths keypad', 'Animation'][i]}<i />
              </button>
            ))}
          </>}
          {dialog === 'stats' && stats && <Statistics history={history} stats={stats} />}
          {dialog === 'map' && <>
            <h3>Grade {selected + 1} · {worlds[selected]}</h3>
            <p>{finished ? 'You didn’t reach this world today. Try again tomorrow.'
              : selected > cleared ? 'Locked. Complete Grade ' + selected + ' to unlock this world.'
              : !run ? 'Your journey begins here. Start with three lives.'
              : selected < cleared ? 'Completed. You can review this question when your run ends.'
              : 'Solve the current question to move forward.'}</p>
            {explore && <button class="g-primary" onClick={() => ref.current?.close()}>{run ? 'Back to question' : 'Back to start'}</button>}
          </>}
          {dialog === 'review' && results && <Review questions={questions} index={selected} select={select} limit={grade} misses={run.misses}
            again={() => show('practice', selected)} />}
          {dialog === 'practice' && results && <Practice original={questions[selected]} keypad={prefs.keys} toggle={() => toggle('keys')} />}
        </div>
      </Modal>
    </div>
  )
}
