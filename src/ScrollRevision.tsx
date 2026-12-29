import { Reset } from './scroll/Reset'
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronsDown,
  Map as MapIcon,
  Lightbulb,
  Share2,
  X,
  Layers,
  ChevronsUp,
  GripVertical,
} from 'lucide-preact'
import { levels } from './levels'
import { random, type Level } from '../engine/core'
import { bank, check, scramble, type Card } from '../engine/scroll/bank'
import { draw, observe, needsWork, area, type Track } from '../engine/scroll/model'
import { facts } from '../engine/scroll/recall'
import { useBook, levelPool, type Session } from './scroll/store'
import { gcseByCode } from './maths-genie'
import { prerequisites } from './prerequisites'
import { href, site } from './sections'
import type { ExamBoard } from './timetables'
import { Diagram } from './gauntlet/Diagram'
import { CopyLink } from './CopyLink'
import { Modal } from './Modal'
import { HomeLink, ThemeButton } from './SiteControls'
import { useFeedViewport } from './scroll/viewport'
import './scroll/feed.css'

function Plot({ graph: g }: { graph: NonNullable<Card['graph']> }) {
  const pts = g.flat
    ? [
        [0, 0],
        [2, g.rise],
        [2 + g.run, g.rise],
        [5 + g.run, g.rise + 2],
      ]
    : [
        [0, 1],
        [g.run, 1 + g.rise],
      ]
  const x = (n: number) => 42 + n * 31,
    y = (n: number) => 149 - 15 * n
  const line = pts.map(([a, b]) => x(a) + ',' + y(b)).join(' ')
  return (
    <svg
      class="sr-plot"
      viewBox="0 0 320 190"
      role="img"
      aria-label={
        (g.flat ? 'Time in minutes, distance in kilometres' : 'x, y') +
        '. Line through ' +
        pts.map((a) => '(' + a.join(', ') + ')').join(', ')
      }
    >
      <g font-size="13" fill="currentColor" text-anchor="middle" font-weight="650">
        {Array.from({ length: 9 }, (_, i) => (
          <g key={i}>
            <path d={'M42 ' + y(i) + 'H290 M' + x(i) + ' 29V149'} stroke="currentColor" opacity=".16" />
            <text x={x(i)} y="164">
              {i}
            </text>
            <text x="28" y={y(i) + 4}>
              {i}
            </text>
          </g>
        ))}
        <path d="M42 24V149H298" stroke="currentColor" stroke-width="1.5" fill="none" />
        <text x={g.flat ? 68 : 42} y="15">
          {g.flat ? 'Distance (km)' : 'y'}
        </text>
        <text x="166" y="182">
          {g.flat ? 'Time (minutes)' : 'x'}
        </text>
      </g>
      {g.flat && <polygon points={line + ' ' + x(5 + g.run) + ',149'} fill="var(--teal)" opacity=".1" />}
      <polyline points={line} stroke="var(--teal)" stroke-width="3.5" fill="none" />
      {pts.map(([a, b]) => (
        <circle
          key={a}
          cx={x(a)}
          cy={y(b)}
          r="4"
          fill="var(--teal)"
          stroke="var(--surface)"
          stroke-width="1.2"
        />
      ))}
    </svg>
  )
}

function Invite() {
  const ref = useRef<HTMLDialogElement>(null)
  async function share() {
    if (navigator.share)
      try {
        await navigator.share({
          title: 'Scroll Revision',
          text: 'Try a few GCSE maths questions with me on SpawnPoint Maths.',
          url: site + 'scroll-revision/',
        })
        return
      } catch (e) {
        if (e instanceof Error && e.name === 'AbortError') return
      }
    if (!ref.current?.open) ref.current?.showModal()
  }
  return (
    <>
      <button
        class="sr-round"
        onClick={() => ref.current?.showModal()}
        aria-label="Share Scroll Revision"
      >
        <Share2 size={19} />
      </button>
      <Modal title="Invite a friend" dialogRef={ref}>
        <p>Share For You. Your answers and revision plan stay on this device.</p>
        {typeof navigator.share === 'function' && (
          <button class="sr-go" onClick={share}>
            <Share2 size={18} />
            Share invitation
          </button>
        )}
        <CopyLink path="scroll-revision/" />
      </Modal>
    </>
  )
}

function Sheet({ board, tier }: { board: ExamBoard; tier: string }) {
  const aqa = board === 'aqa'
  const url = aqa
    ? 'https://www.aqa.org.uk/files/' +
      (tier === 'Higher'
        ? '3089b441-4202-4d84-b4ec-1d30e7713793/289d72256de6312191299efb73ec1331d421c5eb.pdf'
        : '5930961b-6918-4dfe-b9cf-71740d1b3b0d/fabc493bf6d595e6b6e4b253dc282c23a714d69d.pdf')
    : 'https://qualifications.pearson.com/content/dam/pdf/GCSE/mathematics/2015/exam-materials/2026-exam-aid-' +
      tier.toLowerCase() +
      '.pdf'
  return (
    <div class="sr-sheet">
      Learn by heart · Compare with{' '}
      <a href={url} target="_blank" rel="noopener noreferrer">
        {aqa ? 'AQA 2027' : 'Edexcel 2026'} {tier} <ArrowUpRight size={13} />
      </a>
      {!aqa && <div>Check your exam year with your teacher.</div>}
    </div>
  )
}

function Assemble({
  parts,
  seed,
  submit,
}: {
  parts: string[]
  seed: number
  submit: (v: string) => void
}) {
  const [slots, set] = useState<string[]>(parts.map(() => ''))
  const [order] = useState(() => {
    const mixed = scramble(parts, random(seed))
    if (mixed.join() === parts.join()) mixed.push(mixed.shift()!)
    return mixed
  })
  function place(piece: string, i = slots.indexOf('')) {
    if (!parts.includes(piece) || i < 0) return
    const next = slots.map((v) => (v === piece ? '' : v))
    next[i] = piece
    set(next)
  }
  return (
    <div class="sr-build">
      <p>Drag into place or tap in order. Tap a filled space to clear it.</p>
      <div>
        {slots.map((v, i) => (
          <button
            key={i}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              place(e.dataTransfer?.getData('text/plain') ?? '', i)
            }}
            onClick={() => set(slots.map((s, j) => (i === j ? '' : s)))}
            aria-label={'Space ' + (i + 1) + (v ? ' ' + v : ' empty')}
          >
            {v || i + 1}
          </button>
        ))}
      </div>
      <div>
        {order.map((v) => (
          <button
            key={v}
            draggable
            onDragStart={(e) => e.dataTransfer?.setData('text/plain', v)}
            disabled={slots.includes(v)}
            onClick={() => place(v)}
          >
            <GripVertical size={14} />
            {v}
          </button>
        ))}
      </div>
      <button class="sr-go" disabled={slots.includes('')} onClick={() => submit(slots.join(' '))}>
        Check answer
      </button>
    </div>
  )
}

function Input({
  initial,
  card,
  submit,
  formula,
}: {
  initial: string
  card: Card
  submit: (v: string) => void
  formula: boolean
}) {
  const [value, set] = useState(initial)
  const input = useRef<HTMLInputElement>(null)
  const keys = formula ? ['π', '²', '³', '/', '×'] : ['−', '/', '.']
  return (
    <form
      class="sr-input"
      onSubmit={(e) => {
        e.preventDefault()
        if (value.trim()) submit(value)
      }}
    >
      <div>
        <input
          aria-label="Your answer"
          autoComplete="off"
          autoCapitalize="none"
          spellcheck={false}
          enterKeyHint="done"
          placeholder={formula ? 'Formula' : 'Answer'}
          ref={input}
          maxLength={72}
          value={value}
          inputMode={formula || card.answer.includes('n') ? 'text' : 'decimal'}
          onInput={(e) => set(e.currentTarget.value)}
        />
        {card.unit && <b>{card.unit}</b>}
        <button aria-label="Check answer" disabled={!value.trim()} class="sr-go">
          <Check size={17} />
          Check
        </button>
      </div>
      <div>
        {keys.map((k) => (
          <button
            key={k}
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              const el = input.current!
              el.setRangeText(
                k,
                el.selectionStart ?? value.length,
                el.selectionEnd ?? value.length,
                'end',
              )
              set(el.value)
              el.focus()
            }}
          >
            {k}
          </button>
        ))}
        {!formula && !card.answer.includes('n') && (
          <p class="sr-exact">Fractions don’t need simplifying.</p>
        )}
      </div>
    </form>
  )
}
function Symbols({ text }: { text: string }) {
  return (
    <>
      {text
        .split(/(\^\([^()]+\)|\^[0-9?]+)/)
        .map((part, i) => (i % 2 ? <sup key={i}>{part.slice(1).replace(/[()]/g, '')}</sup> : part))}
    </>
  )
}
function cardEdges(el: HTMLElement) {
  return {
    top: el.scrollTop <= 2,
    bottom: el.scrollHeight - el.clientHeight - el.scrollTop <= 3,
  }
}

const levelHref = (level?: number) => href('scroll') + '?level=' + (level ?? 'set')

function LevelPicker({ level }: { level: Level }) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const outside = (event: Event) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [open])
  return (
    <div class="sr-level" ref={root} onKeyDown={e => {
      if (open && e.key === 'Escape') {
        setOpen(false)
        button.current?.focus()
      }
    }}>
      <span aria-current="page">{levels[level].name}</span>
      <button ref={button} aria-expanded={open} aria-label="Change level" onClick={() => setOpen(!open)}>
        <ChevronDown size={16} />
      </button>
      {open && (
        <div class="sr-level-list">
          {levels.map(({ name, grades }, i) => (
            <a key={name} href={levelHref(i)}
              aria-current={level === i ? 'page' : undefined} onClick={() => setOpen(false)}>
              {name}<small>Grades {grades}</small>
            </a>
          ))}
        </div>
      )}
    </div>
  )
}

export function ScrollRevision({ recall, board, level: requested }: { recall: boolean; board: ExamBoard; level?: Level | 'set' }) {
  const viewport = useFeedViewport()
  const { book, temporary, save, reset } = useBook()
  const level = requested === 'set' ? book.selectedLevel : requested
  const choosingLevel = requested === 'set' && level === undefined
  const lastWheel = useRef(-1000)
  const wheelDistance = useRef(0)
  const direction = useRef(1)
  const [turned, setTurned] = useState(false)
  const [choose, setChoose] = useState(false)
  const track: Track = recall ? (book.tier ?? 'Foundation') : 'feed'
  // Keep each feed's place independently, but learn from all practice answers.
  const session = level === undefined ? book[track] : { ...book.levels?.[level], model: book.feed.model }
  function saveSession(updated: Session) {
    if (level === undefined) return save({ ...book, [track]: updated })
    const { model, ...position } = updated
    save({ ...book, selectedLevel: level, feed: { ...book.feed, model }, levels: { ...book.levels, [level]: position } })
  }
  const { model, history = [], back = 0 } = session
  const { current, result } = back ? history[history.length - back] : session
  const picking = choosingLevel || (recall && (choose || !book.tier))
  const outcome = picking || !result?.value ? undefined : result.hit ? 'correct' : 'incorrect'
  const [bad, setBad] = useState(false)
  const [remember, setRemember] = useState(false)
  const start = useRef<{
    x: number; y: number; time: number
    bottom: boolean; top: boolean
    above: number; below: number
  } | null>(null)
  const panel = useRef<HTMLDivElement>(null)
  const canGoBack = back < history.length
  const [edges, setEdges] = useState({ top: true, bottom: true })
  const next = useRef<HTMLButtonElement>(null)
  const nextDraw = (state = model) => draw(state, track, book.salt, Date.now(), prerequisites,
    level === undefined ? undefined : levelPool(level))
  const d = current ?? nextDraw()
  const item = bank.find((f) => f.id === d.id)
  const fact = recall ? facts.find((f) => f.id === d.id) : undefined
  const card = fact ?? item!.make(d.seed)
  // Recalling an option's position should not count as remembering the rule.
  const options = fact?.options ? scramble(fact.options, random(d.seed)) : card.options
  const code = fact?.code ?? item!.code
  const topic = gcseByCode.get(code)!.title
  const signal = model.seen[recall ? d.id : code]
  const preview = fact?.visual && !remember && !result
  const weak = !recall && signal && needsWork(signal)
  const cardKey = [book.salt, track, d.id, d.seed].join('-')
  const id = cardKey + '-' + back
  useLayoutEffect(() => {
    const el = panel.current
    if (!el || picking) return
    const update = () => {
      const bounds = cardEdges(el)
      setEdges(prev => prev.top === bounds.top && prev.bottom === bounds.bottom ? prev : bounds)
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    for (const child of el.children) observer.observe(child)
    el.addEventListener('scroll', update)
    return () => {
      observer.disconnect()
      el.removeEventListener('scroll', update)
    }
  }, [id, picking, !!result, turned, remember, bad])
  // Keep unfinished inputs in memory while navigating the last 100 cards.
  const drafts = useRef(new Map<string, string>())
  function rememberDraft() {
    const text = panel.current?.querySelector('input')?.value
    drafts.current.delete(cardKey)
    if (!text) return
    drafts.current.set(cardKey, text)
    if (drafts.current.size > 100) drafts.current.delete(drafts.current.keys().next().value!)
  }
  const flash = fact?.flash
  const clear = () => {
    setBad(false)
    setRemember(false)
    setTurned(false)
  }
  useEffect(() => {
    clear()
    if (panel.current) panel.current.scrollTop = 0
  }, [id, picking])
  useEffect(() => {
    if (!current && !picking) saveSession({ ...session, current: d })
    else if (level !== undefined && book.selectedLevel !== level) save({ ...book, selectedLevel: level })
  }, [track, picking, book.salt, level])
  useEffect(() => {
    if (!result || picking) return
    next.current?.focus({ preventScroll: true })
    if (!back) showFeedback()
  }, [id, !!result, picking])
  function showFeedback() {
    const view = panel.current
    const feedback = view?.querySelector('.sr-feedback')
    if (!view || !feedback) return
    // Keep the answer heading visible even if the explanation exceeds one screen.
    view.scrollTop += feedback.getBoundingClientRect().top - view.getBoundingClientRect().top - 8
  }
  function answer(value: string) {
    if (result || picking) return
    const verdict = !value
      ? 'wrong'
      : fact?.pieces || flash
        ? value === fact.answer
          ? 'correct'
          : 'wrong'
        : check(card, value)
    if (verdict === 'invalid') {
      setBad(true)
      return
    }
    const hit = verdict === 'correct'
    const updated = observe(model, track, d, hit, Date.now())
    const entry = { current: d, result: { value, hit } }
    // A skipped card can be answered later without changing the current question.
    const patch = back
      ? { history: history.map((e, i) => (i === history.length - back ? entry : e)) }
      : entry
    saveSession({ ...session, ...patch, model: updated })
    setBad(false)
    // Trigger once on submission, never on a reveal, skip or replay.
    if (value && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      try {
        navigator.vibrate?.(hit ? 24 : [35, 60, 35])
      } catch {
        // A browser can expose vibration but block its use. Keep visual feedback.
      }
      if (!hit) panel.current?.animate(
        [0, -5, 5, -3, 3, 0].map(x => ({ transform: 'translateX(' + x + 'px)' })),
        { duration: 300, easing: 'ease-out' },
      )
    }
    if (back) requestAnimationFrame(showFeedback)
  }
  function move(step: 1 | -1) {
    if (picking || (step < 0 && !canGoBack)) return
    rememberDraft()
    direction.current = step
    if (back || step < 0) {
      saveSession({ ...session, back: back - step })
    } else {
      // Skips advance the scheduler without adding any evidence to the level estimate.
      const advanced = result ? model : observe(model, track, d, null, Date.now())
      saveSession({
        model: advanced,
        history: [...history.slice(-99), { current: d, result }],
        current: nextDraw(advanced),
      })
    }
    clear()
    requestAnimationFrame(() => panel.current?.focus({ preventScroll: true }))
  }
  function releaseDrag() {
    start.current = null
    panel.current?.style.removeProperty('transition')
    panel.current?.style.removeProperty('translate')
  }
  return (
    <div
      ref={viewport}
      class="sr-app"
      data-outcome={outcome}
      onKeyDown={(e) => {
        if (picking || (e.target as Element).closest('dialog, .sr-level')) return
        if (e.key === 'PageUp' || e.key === 'PageDown') {
          e.preventDefault()
          if (!e.repeat) move(e.key === 'PageDown' ? 1 : -1)
        }
      }}
    >
      <div class="sr-silk" aria-hidden="true">
        <div class="sr-reflection" />
        <div class="sr-reflection" />
      </div>
      <div class="sr-bar">
        <HomeLink />
        <h1>
          Scroll <span>Revision</span>
        </h1>
        <Reset
          compact
          reset={() => {
            setChoose(false)
            drafts.current.clear()
            clear()
            reset()
          }}
        />
        <ThemeButton className="sr-round" />
        <Invite />
      </div>
      <nav class="sr-tabs" aria-label="Revision feed">
        <a href={href('scroll')} aria-current={!recall && requested === undefined ? 'page' : undefined}>
          <Layers size={17} />
          For You
        </a>
        {level === undefined ? (
          <a href={levelHref(book.selectedLevel)} aria-current={choosingLevel ? 'page' : undefined}>
            {book.selectedLevel === undefined ? 'Set level' : levels[book.selectedLevel].name}
          </a>
        ) : <LevelPicker level={level} />}
        <a href={href('recall')} aria-current={recall ? 'page' : undefined}>
          <BookOpen size={17} />
          Formula Recall
        </a>
      </nav>
      <div
        class="sr-deck"
        onTouchStart={(e) => {
          const t = e.touches[0],
            el = panel.current!
          releaseDrag()
          if (picking || e.touches.length !== 1 || (e.target as Element).closest('input,dialog,[draggable=true]')) return
          const bounds = cardEdges(el)
          const deck = e.currentTarget.getBoundingClientRect()
          const card = el.getBoundingClientRect()
          start.current = {
            time: e.timeStamp,
            x: t.clientX,
            y: t.clientY,
            top: canGoBack && bounds.top,
            bottom: bounds.bottom,
            above: card.top - deck.top,
            below: deck.bottom - card.bottom,
          }
        }}
        onTouchMove={(e) => {
          const s = start.current
          const t = e.touches[0]
          const card = panel.current
          if (!s || !card || !t) return
          const dy = s.y - t.clientY
          if (Math.abs(t.clientX - s.x) > Math.max(12, Math.abs(dy))) return releaseDrag()
          // Leave native scrolling alone unless the gesture began at the relevant edge.
          if (dy > 0 ? !s.bottom : !s.top) return releaseDrag()
          if (e.cancelable) e.preventDefault()
          // The card itself scrolls. Its frame stays unclipped during an edge drag.
          const space = dy > 0 ? s.above : s.below
          const travel = Math.min(84, Math.max(0, space - 5))
          const offset = travel ? -travel * Math.tanh(dy / (travel * 1.6)) : 0
          card.style.transition = 'none'
          card.style.translate = '0 ' + offset + 'px'
        }}
        onTouchCancel={releaseDrag}
        onTouchEnd={(e) => {
          const s = start.current
          const t = e.changedTouches[0]
          releaseDrag()
          if (!s || !t) return
          const dy = s.y - t.clientY
          const distance = Math.abs(dy)
          const duration = Math.max(1, e.timeStamp - s.time)
          const threshold = Math.min(72, Math.max(48, panel.current!.clientHeight * 0.12))
          const flick = distance >= 30 && distance / duration >= 0.45
          if (distance <= Math.abs(s.x - t.clientX) * 1.4 || (!flick && distance < threshold)) return
          if (dy > 0 ? !s.bottom : !s.top) return
          if (e.cancelable) e.preventDefault()
          move(dy > 0 ? 1 : -1)
        }}
        onWheel={(e) => {
          if (e.ctrlKey || picking || (e.target as Element).closest('dialog')) return
          const v = panel.current!,
            dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? v.clientHeight : 1)
          // A single gesture can scroll long content OR turn a page, never both.
          if (e.timeStamp - lastWheel.current > 190) wheelDistance.current = 0
          lastWheel.current = e.timeStamp
          if (
            (dy < 0 && v.scrollTop > 2) ||
            (dy > 0 && v.scrollHeight - v.scrollTop > v.clientHeight + 3)
          ) {
            wheelDistance.current = NaN
            return
          }
          wheelDistance.current += dy
          if (Math.abs(wheelDistance.current) >= 65) {
            wheelDistance.current = NaN
            move(dy > 0 ? 1 : -1)
          }
        }}
      >
        {!picking && (
          <div class="sr-cue">
            {canGoBack && (
              <button
                class="sr-prev"
                aria-label="Back"
                title={edges.top ? 'Swipe down or tap to go back' : 'Tap to go back'}
                onClick={() => move(-1)}
              >
                {edges.top ? <ChevronsUp size={32} /> : 'Back'}
              </button>
            )}
          </div>
        )}
        <div class="sr-frame">
          {board === 'igcse' && (
            <p class="sr-note">Scroll Revision covers GCSE only. Your iGCSE preference is unchanged.</p>
          )}
          {temporary && <p role="status">Storage unavailable. Progress lasts for this visit.</p>}
          {choosingLevel ? (
            <div class="sr-window sr-choose-level" ref={panel}>
              <h2>Choose your level</h2>
              {levels.map(({ name, grades, image }, i) => (
                <a key={name} href={levelHref(i)}>
                  <img src={image} alt="" />
                  <span>{name}<small>Grades {grades}</small></span>
                  <ArrowRight size={19} />
                </a>
              ))}
            </div>
          ) : picking ? (
            <div class="sr-window sr-pick" ref={panel}>
              <span class="sr-label">Formula Recall</span>
              <h2>Which paper are you taking?</h2>
              <p>Recall each formula before revealing it. We’ll bring back the ones you forget.</p>
              {(['Foundation', 'Higher'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => {
                    save({ ...book, tier: t })
                    setChoose(false)
                    setRemember(false)
                    setBad(false)
                  }}
                >
                  <span>
                    {t}
                    <small>
                      {t === 'Higher'
                        ? 'Both tiers, including Higher-only rules'
                        : 'Foundation facts and formulae'}
                    </small>
                  </span>
                  <ArrowRight />
                </button>
              ))}
              <p>
                We leave out formulas printed on the {board === 'aqa' ? 'AQA 2027' : 'Edexcel GCSE 2026'}{' '}
                sheet. Check the sheet for your exam year.
              </p>
            </div>
          ) : (
            <>
              <div
                ref={panel}
                tabIndex={-1}
                class={'sr-window sr-viewport' + (direction.current < 0 ? ' sr-back' : '')}
                key={id}
                aria-labelledby="sr-question"
              >
                <div class="sr-type">
                  <span class="sr-label">{flash ? 'From memory' : recall ? 'Recall' : area(code)}</span>
                  {recall ? (
                    <button onClick={() => setChoose(true)}>
                      {track} <ChevronDown size={16} />
                    </button>
                  ) : (
                    <span>{item!.kind}</span>
                  )}
                </div>
                <h2 id="sr-question">{card.prompt}</h2>
                {card.graph && <Plot graph={card.graph} />}
                {card.diagram && (!fact?.visual || preview || result) && (
                  <Diagram diagram={card.diagram} />
                )}
                {card.formula && (
                  <div class="sr-maths">
                    <Symbols text={card.formula} />
                  </div>
                )}
                {card.note && !result && <p class="sr-note">{card.note}</p>}
                {flash ? (
                  !result && (
                    <div class="sr-flash">
                      {turned ? (
                        <>
                          <div class="sr-maths" role="status">
                            {card.answer}
                          </div>
                          <p>{card.reason}</p>
                          <div class="sr-rate">
                            <button onClick={() => answer('')}>Show again soon</button>
                            <button class="sr-go" onClick={() => answer(card.answer)}>
                              I knew it
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          <p>Say the formula to yourself, then check it.</p>
                          <button class="sr-go" onClick={() => setTurned(true)}>
                            Reveal formula
                          </button>
                        </>
                      )}
                    </div>
                  )
                ) : preview ? (
                  <button class="sr-go" onClick={() => setRemember(true)}>
                    Hide diagram and try
                  </button>
                ) : options ? (
                  <div class={'sr-options' + (options.some((o) => o.length > 18) ? ' sr-wide' : '')}>
                    {options.map((value, i) => {
                      const selected = result?.value === value,
                        right = result && value === card.answer
                      return (
                        <button
                          key={value}
                          disabled={!!result}
                          class={right ? 'sr-right' : selected ? 'sr-wrong' : ''}
                          onClick={() => answer(value)}
                        >
                          <b>
                            {right ? (
                              <Check size={15} aria-label="Correct" />
                            ) : selected ? (
                              <X size={15} aria-label="Your choice" />
                            ) : (
                              'ABCD'[i]
                            )}
                          </b>
                          {value}
                        </button>
                      )
                    })}
                  </div>
                ) : (
                  !result &&
                  (fact?.pieces ? (
                    <Assemble parts={fact.pieces} seed={d.seed} submit={answer} />
                  ) : (
                    <>
                      <Input
                        initial={drafts.current.get(cardKey) ?? ''}
                        card={card}
                        submit={answer}
                        formula={!!fact?.accept}
                      />
                      {card.answer.includes('n') && !fact && (
                        <p class="sr-exact">Equivalent expressions in n count. No need to simplify.</p>
                      )}
                    </>
                  ))
                )}
                {bad && (
                  <p role="alert">
                    {fact?.accept || card.answer.includes('n')
                      ? 'Check the letters and symbols in your expression.'
                      : 'Use a number or a fraction such as 3/4.'}
                  </p>
                )}
                {result ? (
                  <div class={'sr-feedback' + (result.hit ? ' sr-correct' : '')} role="status">
                    <strong>
                      {result.hit ? <Check size={19} /> : <Lightbulb size={19} />}
                      {flash
                        ? result.hit
                          ? 'Remembered'
                          : 'We’ll revisit this'
                        : result.hit
                          ? 'That’s right'
                          : 'Answer'}{' '}
                      · {card.unit === '£' ? '£' : ''}
                      {card.answer} {card.unit !== '£' && card.unit}
                    </strong>
                    {!result.hit && result.value && !card.options && (
                      <small>Your answer was {result.value}</small>
                    )}
                    <p>{card.feedback?.[result.value] ?? card.reason}</p>
                    {weak && !result.hit && (
                      <p>
                        <b>{topic}</b> is worth another look. It’s in your plan with a starting point.
                      </p>
                    )}
                    {fact && <Sheet board={board} tier={track} />}
                  </div>
                ) : (
                  !turned && (
                    <button class="sr-show" onClick={() => answer('')}>
                      I’m not sure · Show me
                    </button>
                  )
                )}
              </div>
            </>
          )}
        </div>
        {!picking && (
          <div class="sr-cue">
            {result ? (
              <button
                ref={next}
                aria-label={back ? 'Forward' : 'Next question'}
                title={edges.bottom ? 'Swipe up or tap to advance' : 'Tap to advance'}
                onClick={() => move(1)}
              >
                {edges.bottom ? <ChevronsDown size={32} /> : 'Next'}
              </button>
            ) : (
              <button
                class="sr-skip"
                aria-label="Skip question"
                title={edges.bottom ? 'Swipe up or tap to skip without an answer' : 'Skip without an answer'}
                onClick={() => move(1)}
              >
                Skip {edges.bottom && <ChevronsDown size={19} aria-hidden="true" />}
              </button>
            )}
            {!!back && (
              <button
                class="sr-current"
                onClick={() => {
                  rememberDraft()
                  direction.current = 1
                  saveSession({ ...session, back: 0 })
                }}
              >
                Current <ArrowRight size={16} />
              </button>
            )}
          </div>
        )}
      </div>
      {!recall && (
        <a class="sr-planlink" href={href('plan')}>
          <MapIcon size={23} />
          <span>
            Ready to sit down and revise?
            <small>Open my revision plan</small>
          </span>
          <ArrowUpRight size={19} />
        </a>
      )}
    </div>
  )
}
