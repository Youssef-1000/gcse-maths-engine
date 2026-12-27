import { useLayoutEffect, useRef, useState } from 'preact/hooks'
import { ArrowLeft, ArrowRight, Delete, Undo2 } from 'lucide-preact'
import type { Puzzle } from '../../engine/forge/types'
import type { Run } from './history'

type Props = {
  run: Run
  puzzle: Puzzle
  edit: (fields: string[]) => void
  submit: () => void
}
type Selection = { row: number; start: number; end: number }
type Revision = { fields: string[]; selection: Selection }
const icons = { backspace: Delete, left: ArrowLeft, right: ArrowRight, undo: Undo2 }
const names: Record<string, string> = {
  backspace: 'Delete', left: 'Move left', right: 'Move right', undo: 'Undo',
  '−': 'Minus', '×': 'Multiply', '÷': 'Divide', '/': 'Fraction bar', '²': 'Square',
  '(': 'Open bracket', ')': 'Close bracket', '.': 'Decimal point', '=': 'Equals', '+': 'Plus', '%': 'Percent',
}
function format(s: string) {
  return s.replaceAll('*', '×').replaceAll('-', '−').replaceAll('^2', '²').replaceAll('^²', '²')
}

// Native selection, keyboard and paste work alongside a touch keypad.
// A revision stores both lines so undo can move across equations.
export function Editor({ run, puzzle, edit, submit }: Props) {
  const solve = run.stage === 3
  const fields = solve ? run.values : run.lines
  const pair = puzzle.equations.length === 2
  const refs = useRef<HTMLInputElement[]>([])
  const [active, setActive] = useState(0)
  const revisions = useRef<Revision[]>([])
  const caret = useRef<Selection | null>(null)
  const before = useRef<Selection | null>(null)
  const getSelection = (row = active): Selection => {
    const field = refs.current[row]
    return { row, start: field.selectionStart ?? 0, end: field.selectionEnd ?? 0 }
  }
  function focus({ row, start, end }: Selection) {
    const input = refs.current[row]
    input.focus({ preventScroll: true })
    input.setSelectionRange(start, end)
    setActive(row)
  }
  useLayoutEffect(() => {
    if (caret.current) focus(caret.current)
    caret.current = null
  })
  function update(text: string, selection: Selection, next: number) {
    const { row } = selection
    const value = format(text).slice(0, 120)
    if (fields[row] === value) return
    const revised = [...fields]
    revised[row] = value
    revisions.current = [...revisions.current.slice(-49), { fields, selection }]
    const pos = Math.min(value.length, format(text.slice(0, next)).length)
    caret.current = { row, start: pos, end: pos }
    edit(revised)
  }
  function press(key: string) {
    const sel = getSelection()
    const { start, end } = sel
    const line = fields[active]
    if (key === 'undo') {
      const previous = revisions.current.pop()
      if (previous) {
        caret.current = previous.selection
        edit(previous.fields)
      }
    } else if (key === 'left' || key === 'right') {
      const pos = key === 'left'
        ? Math.max(0, start - Number(start === end)) : Math.min(line.length, end + Number(start === end))
      focus({ row: active, start: pos, end: pos })
    } else if (key === 'clear') update('', sel, 0)
    else {
      const erase = key === 'backspace'
      const from = erase && start === end ? Math.max(0, start - 1) : start
      const token = erase ? '' : key
      if (line.length - (end - from) + token.length <= 120)
        update(line.slice(0, from) + token + line.slice(end), sel, from + token.length)
    }
  }
  const keys = [
    '7', '8', '9', '(', ')', 'backspace',
    '4', '5', '6', '×', '÷', '²',
    '1', '2', '3', '+', '−', solve ? '%' : run.variable,
    '0', '.', '/', 'left', 'right', solve ? 'undo' : '=',
  ]
  function keycap(key: string) {
    const Icon = Object.hasOwn(icons, key) ? icons[key as keyof typeof icons] : undefined
    const kind = Icon ? 'tool' : key === '=' || key === run.variable || key === 'y' ? 'special' :
      /[0-9.]/.test(key) ? 'digit' : 'op'
    return (
      <button key={key} type="button" class={'ef-key ' + kind} aria-label={names[key] ?? key}
        title={names[key]} tabIndex={-1}
        onMouseDown={e => e.preventDefault()} onClick={() => press(key)}>
        {Icon ? <Icon size={20} aria-hidden="true" /> : key === '²' ? (
          <svg width="23" height="22" viewBox="0 0 23 22" fill="none" stroke="currentColor"
            stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
            <rect x="2" y="7" width="12" height="12" rx="1" />
            <path d="M15 4Q16 1 19 2Q23 4 15 10H21" />
          </svg>
        ) : key}
      </button>
    )
  }
  return (
    <div class="ef-editor">
      <div class="ef-edit-tools">
        <span>{solve ? 'Your answer' : 'Your equation'}{pair && 's'}</span>
        {!solve && pair && keycap('y')}
        {!solve && keycap('%')}
        {!solve && <button type="button" onClick={() => press('undo')} disabled={!revisions.current.length}>
          <Undo2 size={15} aria-hidden="true" /> Undo
        </button>}
        <button type="button" disabled={!fields[active]} onClick={() => press('clear')}>Clear</button>
      </div>
      {puzzle.equations.map((_, row) => {
        const letter = row === 0 ? run.variable : 'y'
        const unit = puzzle.units[row]
        const label = solve ? 'Value of ' + letter + (unit ? ' in ' + unit : '') : 'Equation' + (pair ? ' ' + (row + 1) : '')
        return (
          <label key={row} class={'ef-input' + (row === active ? ' active' : '')}>
            {solve ? <b>{letter} = {unit === '£' && '£'}</b> : pair && <small>{row + 1}</small>}
            <input ref={el => { if (el) refs.current[row] = el }} aria-label={label} type="text"
              placeholder={solve ? '?' : 'Use ' + (pair ? 'x, y' : run.variable) + ' and ='} maxLength={120} inputMode="none"
              autoCorrect="off" autoComplete="off" spellcheck={false} autoCapitalize="off"
              value={fields[row]} onFocus={() => setActive(row)}
              onBeforeInput={() => { before.current = getSelection(row) }}
              onInput={e => {
                const input = e.currentTarget
                const selection = before.current ?? getSelection(row)
                before.current = null
                update(input.value, selection, input.selectionStart ?? input.value.length)
              }}
              onKeyDown={e => {
                if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
                  e.preventDefault()
                  press('undo')
                } else if (e.key === 'Enter') {
                  e.preventDefault()
                  if (row === 0 && pair && !fields[1]) focus({ row: 1, start: 0, end: 0 })
                  else submit()
                }
              }} />
            {solve && unit !== '£' && <b>{unit}</b>}
          </label>
        )
      })}
      <div class="ef-pad" role="group" aria-label="Maths keyboard">{keys.map(keycap)}</div>
    </div>
  )
}
