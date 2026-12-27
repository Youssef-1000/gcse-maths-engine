import { useEffect, useRef, useState } from 'preact/hooks'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  ClipboardCheck,
  Lightbulb,
  Share2,
  X,
  Layers,
  MoveUp,
  GripVertical,
} from 'lucide-preact'
import { random } from '../engine/core'
import { bank, check, scramble, type Card } from '../engine/scroll/bank'
import { draw, observe, needsWork, area, type Track } from '../engine/scroll/model'
import { facts, type Fact } from '../engine/scroll/recall'
import { useBook } from './scroll/store'
import { gcseByCode } from './maths-genie'
import { prerequisites } from './prerequisites'
import { href, site } from './sections'
import type { ExamBoard } from './timetables'
import { Diagram } from './gauntlet/Diagram'
import { CopyLink } from './CopyLink'
import { Modal } from './Modal'
import logo from './assets/mark.svg'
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
      <g font-size="11" fill="currentColor" text-anchor="middle" font-weight="650">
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

function Sheet({ board, tier, fact }: { board: ExamBoard; tier: string; fact: Fact }) {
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
      {fact.supplied ? 'On the formula sheet' : 'Learn by heart'} ·{' '}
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
  card,
  submit,
  formula,
}: {
  card: Card
  submit: (v: string) => void
  formula: boolean
}) {
  const [value, set] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const keys = formula ? ['π', '²', '³', '/', '×'] : ['−', '/', '.']
  return (
    <form
      class="sr-input"
      onSubmit={(e) => {
        e.preventDefault()
        submit(value)
      }}
    >
      <div>
        <input
          aria-label="Your answer"
          autoComplete="off"
          autoCapitalize="none"
          spellcheck={false}
          enterKeyHint="done"
          placeholder={formula ? 'Type your formula' : 'Your answer'}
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
export function ScrollRevision({ recall, board }: { recall: boolean; board: ExamBoard }) {
  const { book, temporary, save } = useBook()
  const [choose, setChoose] = useState(false)
  const track: Track = recall ? (book.tier ?? 'Foundation') : 'feed'
  const { model, current, result } = book[track]
  const picking = recall && (choose || !book.tier)
  const [bad, setBad] = useState(false)
  const [remember, setRemember] = useState(false)
  const start = useRef<{ x: number; y: number; bottom: boolean } | null>(null)
  const panel = useRef<HTMLDivElement>(null)
  const feedback = useRef<HTMLDivElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const d = current ?? draw(model, track, book.salt, Date.now(), prerequisites)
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
  const id = track + d.id + d.seed
  useEffect(() => {
    if (!current && !picking) save({ ...book, [track]: { model, current: d } })
  }, [track, picking])
  useEffect(() => {
    if (result) {
      next.current?.focus({ preventScroll: true })
      const box = feedback.current
      if (box && box.getBoundingClientRect().bottom > innerHeight - 95)
        next.current?.scrollIntoView({ block: 'end' })
    }
  }, [result])
  function answer(value: string) {
    if (result || picking) return
    const verdict = !value
      ? 'wrong'
      : fact?.pieces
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
    save({ ...book, [track]: { model: updated, current: d, result: { value, hit } } })
    setBad(false)
  }
  function advance() {
    if (picking) return
    const updated = result ? model : observe(model, track, d, null, Date.now())
    save({
      ...book,
      [track]: { model: updated, current: draw(updated, track, book.salt, Date.now(), prerequisites) },
    })
    setRemember(false)
    setBad(false)
    window.scrollTo(0, 0)
    requestAnimationFrame(() => panel.current?.focus({ preventScroll: true }))
  }
  return (
    <div class="sr-app">
      <div class="sr-bar">
        <a href={href('home')} aria-label="SpawnPoint Maths home">
          <img alt="" src={logo} />
        </a>
        <h1>
          Scroll <span>Revision</span>
        </h1>
        <Invite />
      </div>
      <nav class="sr-tabs" aria-label="Revision feed">
        <a href={href('scroll')} aria-current={!recall ? 'page' : undefined}>
          <Layers size={17} />
          For You
        </a>
        <a href={href('recall')} aria-current={recall ? 'page' : undefined}>
          <BookOpen size={17} />
          Formula Recall
        </a>
      </nav>
      {board === 'igcse' && (
        <p class="sr-note">Scroll Revision covers GCSE only. Your iGCSE preference is unchanged.</p>
      )}
      {temporary && <p role="status">Storage unavailable. Progress lasts for this visit.</p>}
      {picking ? (
        <div class="sr-window sr-pick">
          <span class="sr-label">Formula Recall</span>
          <h2>Which paper are you taking?</h2>
          <p>Bring facts back to mind before you need them. We’ll revisit the ones that slip away.</p>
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
            Sheet notes use {board === 'aqa' ? 'AQA 2027' : 'Edexcel GCSE 2026'} guidance. Check the
            sheet for your exam year.
          </p>
        </div>
      ) : (
        <>
          <div
            ref={panel}
            tabIndex={-1}
            class="sr-window"
            key={id}
            onTouchStart={(e) => {
              const t = e.touches[0]
              start.current =
                e.touches.length === 1 && !(e.target as Element).closest('input,[draggable=true]')
                  ? {
                      x: t.clientX,
                      y: t.clientY,
                      bottom:
                        scrollY + innerHeight >= document.documentElement.scrollHeight - 4 ||
                        (next.current?.getBoundingClientRect().bottom ?? Infinity) <= innerHeight,
                    }
                  : null
            }}
            onTouchEnd={(e) => {
              const s = start.current,
                t = e.changedTouches[0]
              start.current = null
              if (
                s?.bottom &&
                s.y - t.clientY > 75 &&
                s.y - t.clientY > Math.abs(s.x - t.clientX) * 1.6
              ) {
                advance()
              }
            }}
            onKeyDown={(e) => {
              if (e.key === 'PageDown') {
                e.preventDefault()
                advance()
              }
            }}
          >
            <div class="sr-type">
              <span class="sr-label">{recall ? 'Recall' : area(code)}</span>
              {recall ? (
                <button onClick={() => setChoose(true)}>
                  {track} <ChevronDown size={16} />
                </button>
              ) : (
                <span>{item!.kind}</span>
              )}
            </div>
            <h2>{card.prompt}</h2>
            {card.graph && <Plot graph={card.graph} />}
            {card.diagram && (!fact?.visual || preview || result) && <Diagram diagram={card.diagram} />}
            {card.formula && (
              <div class="sr-maths">
                <Symbols text={card.formula} />
              </div>
            )}
            {card.note && !result && <p class="sr-note">{card.note}</p>}
            {preview ? (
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
                <Input card={card} submit={answer} formula={!!fact?.accept} />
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
              <div
                ref={feedback}
                class={'sr-feedback' + (result.hit ? ' sr-correct' : '')}
                role="status"
              >
                <strong>
                  {result.hit ? <Check size={19} /> : <Lightbulb size={19} />}
                  {result.hit ? 'That’s right' : 'Answer'} · {card.unit === '£' ? '£' : ''}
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
                {!recall && !weak && model.count % 9 === 0 && (
                  <p>Each answer helps SpawnPoint refine your revision plan.</p>
                )}
                {fact && <Sheet board={board} tier={track} fact={fact} />}
              </div>
            ) : (
              !preview && (
                <button class="sr-show" onClick={() => answer('')}>
                  I’m not sure · Show me
                </button>
              )
            )}
            <div class="sr-actions">
              <span>
                <MoveUp size={14} />
                Swipe up {result ? 'to continue' : 'to skip'}
              </span>
              <button class={result ? 'sr-go' : 'sr-skip'} ref={next} onClick={advance}>
                {result ? 'Next question' : 'Skip'}
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
        </>
      )}
      {!recall && (
        <a class="sr-planlink" href={href('plan')}>
          <ClipboardCheck size={23} />
          <span>
            Ready to sit down and revise?<small>Open my revision plan</small>
          </span>
          <ArrowUpRight size={18} />
        </a>
      )}
    </div>
  )
}
