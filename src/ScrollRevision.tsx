import { Reset } from './scroll/Reset'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  Eye,
  ArrowLeft,
  Map as MapIcon,
  Lightbulb,
  KeyboardOff,
  Share2,
  X,
  Layers,
  ChartNoAxesCombined,
  ChevronsUp,
  GripVertical,
} from 'lucide-preact'
import { levels } from './levels'
import { random, type Level } from '../engine/core'
import { check, scramble, type Card } from '../engine/scroll/bank'
import { draw, observe, needsWork, area, type Track } from '../engine/scroll/model'
import { useBook, levelPool, type Session } from './scroll/store'
import { prerequisites } from './prerequisites'
import { href, site } from './sections'
import type { ExamBoard } from './timetables'
import { question, Visual } from './scroll/Visual'
import { CopyLink } from './CopyLink'
import { Modal } from './Modal'
import mark from './assets/mark.svg'
import { Explore } from './scroll/Explore'
import { ThemeButton } from './SiteControls'
import { useFeedViewport } from './scroll/viewport'
import './scroll/feed.css'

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
        <Share2 size={19} /> Share Scroll Revision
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
  submit: (v: string) => boolean
  formula: boolean
}) {
  const [value, set] = useState(initial)
  const [invalid, setInvalid] = useState(false)
  function change(text: string) {
    setInvalid(false)
    set(text)
  }
  const input = useRef<HTMLInputElement>(null)
  const keys = formula ? ['π', '²', '³', '/', '×'] : ['−', '/', '.']
  return (
    <form
      class="sr-input"
      onSubmit={(e) => {
        e.preventDefault()
        if (value.trim() && !submit(value)) {
          setInvalid(true)
          input.current?.focus({ preventScroll: true })
        }
      }}
    >
      <div>
        <input
          aria-label="Your answer"
          aria-invalid={invalid}
          aria-describedby={invalid ? 'sr-error' : undefined}
          autoComplete="off"
          autoCapitalize="none"
          spellcheck={false}
          enterKeyHint="done"
          placeholder={formula ? 'Formula' : 'Answer'}
          ref={input}
          maxLength={72}
          value={value}
          inputMode={formula || card.answer.includes('n') ? 'text' : 'decimal'}
          onInput={(e) => change(e.currentTarget.value)}
        />
        {card.unit && <b>{card.unit}</b>}
        <button onPointerDown={(e) => e.preventDefault()} aria-label="Check answer" disabled={!value.trim()} class="sr-go">
          <Check size={17} />
          Check
        </button>
      </div>
      <div>
        {keys.map((k) => (
          <button
            key={k}
            type="button"
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => {
              const el = input.current!
              el.setRangeText(
                k,
                el.selectionStart ?? value.length,
                el.selectionEnd ?? value.length,
                'end',
              )
              change(el.value)
              el.focus()
            }}
          >
            {k}
          </button>
        ))}
        <button type="button" class="sr-dismiss" aria-label="Hide keyboard"
          onClick={() => input.current?.blur()}>
          <KeyboardOff size={19} />
        </button>
        {!formula && !card.answer.includes('n') && (
          <p class="sr-exact">Fractions don’t need simplifying.</p>
        )}
      </div>
      {invalid && (
        <p id="sr-error" role="alert">
          {formula || card.answer.includes('n')
            ? 'Check the letters and symbols in your expression.'
            : 'Use a number or a fraction such as 3/4.'}
        </p>
      )}
    </form>
  )
}
function cardEdges(el: HTMLElement) {
  return {
    top: el.scrollTop <= 2,
    bottom: el.scrollHeight - el.clientHeight - el.scrollTop <= 3,
  }
}

const levelHref = (level?: number) => href('scroll') + '?level=' + (level ?? 'set')

function FeedMenu({ level, recall, selected, choosing, reset }: {
  level?: Level; recall: boolean; selected?: Level; choosing: boolean; reset: () => void
}) {
  const label = recall ? 'Formula Recall' : choosing ? 'Set level' : level === undefined ? 'For You' : levels[level].name
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    function outside(event: Event) {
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
    <div class="sr-tabs" ref={root} onKeyDown={e => {
      if (open && e.key === 'Escape' && !(e.target as Element).closest('dialog')) {
        setOpen(false)
        button.current?.focus()
      }
    }}>
      <button class="sr-mode" aria-expanded={open} ref={button}
        aria-label={level === undefined ? undefined : 'Change level · ' + levels[level].name}
        onClick={() => setOpen(!open)}>
        <span>{label}</span>
        <ChevronDown size={16} />
      </button>
      {open && (
        <div role="navigation" aria-label="Revision feed" class="sr-menu">
          <a href={href('scroll')} aria-current={!recall && !choosing && level === undefined ? 'page' : undefined}>
            <Layers size={18} /> For You
          </a>
          {level === undefined ? (
            <a href={levelHref(selected)} aria-current={choosing ? 'page' : undefined}>
              <ChartNoAxesCombined size={18} />{selected === undefined ? 'Set level' : levels[selected].name}
            </a>
          ) : (
            <div class="sr-level-list">
              {levels.map(({ name, grades }, i) => (
                <a key={name} href={levelHref(i)} aria-current={level === i ? 'page' : undefined}>
                  {name}<small>Grades {grades}</small>
                </a>
              ))}
            </div>
          )}
          <a href={href('recall')} aria-current={recall ? 'page' : undefined}>
            <BookOpen size={18} /> Formula Recall
          </a>
          <Invite />
          <Reset reset={() => { setOpen(false); reset() }} />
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
  const [hint, setHint] = useState(false)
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
  const [remember, setRemember] = useState(false)
  const start = useRef<{
    x: number; y: number; time: number
    bottom: boolean; top: boolean
  } | null>(null)
  const focusOnMove = useRef(false)
  const page = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const canGoBack = back < history.length
  const [atBottom, setAtBottom] = useState(true)
  const next = useRef<HTMLButtonElement>(null)
  const nextDraw = (state = model) => draw(state, track, book.salt, Date.now(), prerequisites,
    level === undefined ? undefined : levelPool(level))
  const d = current ?? nextDraw()
  const { item, fact, card, code } = question(d, recall)
  // Forecast a skip without recording it. An answer changes the model and refreshes the preview.
  const upcoming = useMemo(() => {
    if (back > 1) return history[history.length - back + 1].current
    if (back === 1) return session.current ?? nextDraw()
    return nextDraw(result ? model : observe(model, track, d, null, Date.now()))
  }, [model, track, book.salt, level, back, d.id, d.seed, result, session.current, session.history])
  const following = question(upcoming, recall)
  const nextTopic = area(following.code)
  const action = result ? (back ? 'Forward' : 'Next question') : 'Skip question'
  const cue = atBottom ? 'Swipe up' : result ? 'Next' : 'Skip'
  // Recalling an option's position should not count as remembering the rule.
  const options = fact?.options ? scramble(fact.options, random(d.seed)) : card.options
  const signal = model.seen[recall ? d.id : code]
  const preview = fact?.visual && !remember && !result
  const flash = fact?.flash
  const hideDiagram = !!fact?.visual && !preview && !result
  const textOnly = !card.graph && !card.scatter && !card.formula && (!card.diagram || hideDiagram)
  const prompt = (
    <>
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
      <h2 id="sr-question">
        {card.prompt.split(/(?<=\. )(?=[^.!?]+\?$)/).map((part, i) =>
          i ? <strong key={i}>{part}</strong> : part)}
      </h2>
    </>
  )
  const weak = !recall && signal && needsWork(signal)
  const cardKey = [book.salt, track, d.id, d.seed].join('-')
  const id = cardKey + '-' + back
  useLayoutEffect(() => {
    if (focusOnMove.current) {
      panel.current?.focus({ preventScroll: true })
      focusOnMove.current = false
    }
  }, [id])
  useLayoutEffect(() => {
    const el = panel.current
    if (!el || picking) return
    const update = () => setAtBottom(cardEdges(el).bottom)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    for (const child of el.children) observer.observe(child)
    el.addEventListener('scroll', update)
    return () => {
      observer.disconnect()
      el.removeEventListener('scroll', update)
    }
  }, [id, picking, !!result, turned, remember])
  // Keep unfinished inputs in memory while navigating the last 100 cards.
  const drafts = useRef(new Map<string, string>())
  function rememberDraft() {
    const text = panel.current?.querySelector('input')?.value
    drafts.current.delete(cardKey)
    if (!text) return
    drafts.current.set(cardKey, text)
    if (drafts.current.size > 100) drafts.current.delete(drafts.current.keys().next().value!)
  }
  const clear = () => {
    setRemember(false)
    setTurned(false)
    setHint(false)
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
  useLayoutEffect(() => {
    if (hint && !result) panel.current?.querySelector('.sr-hint')?.scrollIntoView({ block: 'nearest' })
  }, [hint])
  function showFeedback() {
    const view = panel.current
    const feedback = view?.querySelector('.sr-feedback')
    if (!view || !feedback) return
    // Keep the answer heading visible even if the explanation exceeds one screen.
    view.scrollTop += feedback.getBoundingClientRect().top - view.getBoundingClientRect().top - 8
  }
  function answer(value: string) {
    if (result || picking) return false
    const verdict = !value
      ? 'wrong'
      : fact?.pieces || flash
        ? value === fact.answer
          ? 'correct'
          : 'wrong'
        : check(card, value)
    if (verdict === 'invalid') return false
    const hit = verdict === 'correct'
    const updated = observe(model, track, d, hit, Date.now())
    const entry = { current: d, result: { value, hit } }
    // A skipped card can be answered later without changing the current question.
    const patch = back
      ? { history: history.map((e, i) => (i === history.length - back ? entry : e)) }
      : entry
    saveSession({ ...session, ...patch, model: updated })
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
    return true
  }
  function move(step: 1 | -1) {
    if (viewport.current?.hasAttribute('data-keyboard') || picking || (step < 0 && !canGoBack)) return
    rememberDraft()
    const deck = page.current!.parentElement!
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      deck.dataset.slide = step === 1 ? 'forward' : 'back'
      const transition = document.startViewTransition(() => advance(step))
      transition.finished.finally(() => delete deck.dataset.slide)
    } else advance(step)
  }
  function advance(step: 1 | -1) {
    focusOnMove.current = true
    if (back || step < 0) {
      saveSession({ ...session, back: back - step })
    } else {
      // Skips advance the scheduler without adding any evidence to the level estimate.
      const advanced = result ? model : observe(model, track, d, null, Date.now())
      saveSession({
        model: advanced,
        history: [...history.slice(-99), { current: d, result }],
        current: upcoming,
      })
    }
    clear()
  }
  function releaseDrag() {
    start.current = null
    page.current?.style.removeProperty('transition')
    page.current?.style.removeProperty('translate')
  }
  return (
    <div
      ref={viewport}
      class="sr-app"
      data-outcome={outcome}
      onKeyDown={(e) => {
        if (picking || (e.target as Element).closest('dialog, .sr-tabs')) return
        if (e.key === 'PageUp' || e.key === 'PageDown') {
          e.preventDefault()
          if (!e.repeat) move(e.key === 'PageDown' ? 1 : -1)
        }
      }}
    >
      <div class="sr-bar">
        <h1><a href="./" class="site-home" title="Home" aria-label="Scroll Revision · Home">
          <img src={mark} alt="" /><span>Scroll Revision</span>
        </a></h1>
        {!picking && canGoBack && (
          <button class="sr-prev" aria-label="Back" title="Previous question" onClick={() => move(-1)}>
            <ArrowLeft size={19} />
          </button>
        )}
        {!picking && !!back && (
          <button class="sr-current" onClick={() => {
            rememberDraft()
            focusOnMove.current = true
            saveSession({ ...session, back: 0 })
          }}>Current <ArrowRight size={15} /></button>
        )}
        <FeedMenu level={level} choosing={choosingLevel} selected={book.selectedLevel} recall={recall} reset={() => {
          setChoose(false)
          drafts.current.clear()
          clear()
          reset()
        }} />
        {!recall && (
          <a class="sr-planlink" href={href('plan')} title="Ready to sit down and revise? Open my revision plan"
            aria-label="Ready to sit down and revise? Open my revision plan">
            <MapIcon size={20} />
          </a>
        )}
        <ThemeButton className="sr-round" />
      </div>
      <div
        class="sr-deck"
        onTouchStart={(e) => {
          const t = e.touches[0],
            el = panel.current!
          releaseDrag()
          if (picking || viewport.current?.hasAttribute('data-keyboard')) return
          if (e.touches.length !== 1 || (e.target as Element).closest('input,dialog,[draggable=true]')) return
          const bounds = cardEdges(el)
          start.current = {
            time: e.timeStamp,
            x: t.clientX,
            y: t.clientY,
            top: canGoBack && bounds.top,
            bottom: bounds.bottom,
          }
        }}
        onTouchMove={(e) => {
          const s = start.current
          const t = e.touches[0]
          const card = page.current
          if (!s || !card || !t) return
          const dy = s.y - t.clientY
          if (Math.abs(t.clientX - s.x) > Math.max(12, Math.abs(dy))) return releaseDrag()
          // Leave native scrolling alone unless the gesture began at the relevant edge.
          if (dy > 0 ? !s.bottom : !s.top) return releaseDrag()
          if (e.cancelable) e.preventDefault()
          const travel = card.clientHeight * (dy > 0 ? 0.23 : 0.15)
          const offset = -travel * Math.tanh(dy / travel)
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
        <div class="sr-page" ref={page} key={id}>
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
                class="sr-window sr-viewport"
                data-layout={textOnly ? 'text' : card.formula ? 'equation' : 'figure'}
                key={id}
                aria-labelledby="sr-question"
              >
                <div class="sr-art">
                  <Visual card={card} hideDiagram={hideDiagram} />
                  {textOnly && prompt}
                  <Explore code={code} />
                </div>
                <div class="sr-content">
                  {!textOnly && prompt}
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
                        <div class="sr-resume">
                          This topic is in your revision plan. <Explore code={code} inline />
                        </div>
                      )}
                      {fact && <Sheet board={board} tier={track} />}
                    </div>
                  ) : (
                    !turned && (
                      <>
                        <div class="sr-help">
                          <button aria-expanded={hint} onClick={() => setHint(!hint)}>
                            <Lightbulb size={18} /> {hint ? 'Hide hint' : 'Get a hint'}
                          </button>
                          <button class="sr-show" onClick={() => answer('')}>
                            <Eye size={18} /> Show answer
                          </button>
                        </div>
                        {hint && <p class="sr-hint" role="status">{prerequisites[code][0]}</p>}
                      </>
                    )
                  )}
                </div>
              </div>
              <div class="sr-preview">
                <div class="sr-art" aria-hidden="true">
                  <Visual card={following.card} preview />
                </div>
                <button
                  ref={next}
                  class={'sr-peek' + (result ? '' : ' sr-skip')}
                  title={result ? 'Next question' : 'Skip without an answer'}
                  onClick={() => move(1)}
                >
                  <span>Up next <i /> {nextTopic}</span>
                  <span class="sr-cue">{cue}{atBottom && <ChevronsUp size={21} />}</span>
                  <span class="sr-hidden">{action}</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
