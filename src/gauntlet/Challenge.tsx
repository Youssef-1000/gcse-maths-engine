import { useLayoutEffect, useRef, useState } from 'preact/hooks'
import { ArrowRight, Check, ChevronLeft, ChevronRight, Delete, Keyboard, X } from 'lucide-preact'
import type { Question } from '../../engine/gauntlet/types'
import { Diagram } from './Diagram'
import { worlds } from './run'
import type { Phase } from './Arena'

type Props = {
  q: Question
  previous: string[]
  phase: Phase
  draft: string
  last: boolean
  practice?: boolean
  invalid: string
  onSubmit: () => void
  onEdit: (text: string) => void
  keypad: boolean
  onToggle: () => void
}

// Only format the authored notation. Never interpret student input as markup.
function Notation({ formula }: { formula: string }) {
  return (
    <div class="g-formula" role="math" aria-label={formula}>
      {formula.split(',  ').map((line, r) => (
        <div key={r} aria-hidden="true">
          {line.split(/(\^\([^()]+\)|(?:\([^()]+\)|\d+)\/(?:\([^()]+\)|x³|\d+))/g).map((part, i) => {
            if (!(i % 2)) return part
            if (part.startsWith('^')) return <sup key={i}>{part.slice(2, -1)}</sup>
            return <span class="g-ratio" key={i}>{part.split('/').map((v, j) =>
              <span key={j}>{v.replace(/^\((.*)\)$/, '$1')}</span>
            )}</span>
          })}
        </div>
      ))}
    </div>
  )
}

export function Problem({ q }: { q: Question }) {
  return (
    <div class="g-problem">
      <p>{q.prompt}</p>
      {q.diagram && <Diagram diagram={q.diagram} />}
      {q.formula && <Notation formula={q.formula} />}
      {q.instruction && <p class="g-note">{q.instruction}</p>}
    </div>
  )
}

const labels: Record<string, string> = {
  '←': 'Move left', '→': 'Move right', '⌫': 'Delete', '.': 'Decimal point', '/': 'Fraction bar',
  '−': 'Minus', '+': 'Plus', '×': 'Multiply', '²': 'Square', '(': 'Open bracket', ')': 'Close bracket',
}

export function Challenge({ q, previous, phase, draft, last, practice, invalid, onSubmit, onEdit, keypad, onToggle }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const caret = useRef<number | null>(null)
  const [submitted, setSubmitted] = useState('')
  const good = phase === 'hit' || phase === 'win'
  const locked = !['ready', 'miss'].includes(phase)
  const keys = q.variable
    ? ['7', '8', '9', '(', ')', '⌫', '4', '5', '6', '×', '/', '²', '1', '2', '3', '+', '−', q.variable, '0', '.', '←', '→']
    : ['1', '2', '3', '⌫', '4', '5', '6', '−', '7', '8', '9', '/', '←', '0', '.', '→']
  useLayoutEffect(() => {
    if (!locked) input.current?.focus({ preventScroll: true })
  }, [locked, q, keypad, previous.length, invalid])
  useLayoutEffect(() => {
    const node = input.current
    if (node && caret.current !== null) {
      node.focus({ preventScroll: true })
      node.setSelectionRange(caret.current, caret.current)
      caret.current = null
    }
  })
  function press(key: string) {
    const node = input.current!
    const from = node.selectionStart ?? draft.length
    const to = node.selectionEnd ?? from
    if (key === '←' || key === '→') {
      const pos = key === '←' ? Math.max(0, from - Number(from === to)) : Math.min(draft.length, to + Number(from === to))
      node.focus({ preventScroll: true })
      node.setSelectionRange(pos, pos)
      return
    }
    const erase = key === '⌫'
    const start = erase && from === to ? Math.max(0, from - 1) : from
    const s = draft.slice(0, start) + (erase ? '' : key) + draft.slice(to)
    if (s.length > 80) return
    caret.current = start + Number(!erase)
    onEdit(s)
  }
  return (
    <section class={'g-panel g-play' + (good ? ' g-correct' : '')} aria-labelledby="g-title">
      <div class="g-eyebrow">{practice ? 'Practice · Grade ' : 'Grade '}{q.grade}{last && !practice && <span>Last life</span>}</div>
      <h2 id="g-title">{practice ? q.topic : worlds[q.grade - 1]}</h2>
      <Problem q={q} />
      <form onSubmit={e => {
        e.preventDefault()
        if (!locked) { setSubmitted(draft); onSubmit() }
      }}>
        <div class="g-field">
          {q.unit === '£' && <b>£</b>}
          <input type="text" inputMode={keypad ? 'none' : 'text'} autoCapitalize="off" autoCorrect="off" spellcheck={false}
            ref={input} aria-label="Your answer" autoComplete="off" maxLength={80}
            aria-invalid={!!invalid} aria-describedby="g-feedback"
            placeholder={q.variable ? 'Expression in ' + q.variable : 'Your answer'}
            value={good ? submitted : draft} readOnly={locked}
            onInput={e => onEdit(e.currentTarget.value)}
          />
          {q.unit && q.unit !== '£' && <b>{q.unit}</b>}
          {good ? <Check class="g-check" size={27} aria-label="Correct" /> :
            <button type="button" class="g-clear" aria-label="Clear answer" disabled={locked || !draft}
              onClick={() => { onEdit(''); input.current?.focus() }}><X size={19} /></button>}
        </div>
        <div id="g-feedback" role="status">
          {invalid && <p class="g-error">{invalid}</p>}
          {previous.length > 0 && <div class="g-misses">Try again
            {previous.map((a, i) => <s key={i}>{a}</s>)}
          </div>}
        </div>
        {keypad && (
          <div class={'g-pad' + (q.variable ? ' algebra' : '')} role="group" aria-label="Maths keyboard">
            {keys.map(key => <button key={key} type="button" tabIndex={-1} aria-label={labels[key] || key}
              disabled={locked} onMouseDown={e => e.preventDefault()} onClick={() => press(key)}>
              {key === '⌫' ? <Delete size={20} /> : key === '←' ? <ChevronLeft size={20} /> :
                key === '→' ? <ChevronRight size={20} /> : key}
            </button>)}
          </div>
        )}
        <div class="g-submit">
          <button type="button" class="g-icon" disabled={locked} aria-label="Maths keypad" title="Toggle maths keypad"
            aria-pressed={keypad} onClick={onToggle}><Keyboard size={22} /></button>
          <button class="g-primary" disabled={locked}>{good ? 'Correct!' : 'Submit answer'} <ArrowRight size={21} /></button>
        </div>
      </form>
    </section>
  )
}
