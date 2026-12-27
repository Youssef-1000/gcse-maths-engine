import { useRef, useState, useLayoutEffect } from 'preact/hooks'
import { ArrowDown, ArrowRight, ArrowUp, Check, ChevronDown, Lightbulb, KeyRound, Hammer } from 'lucide-preact'
import { solveTip } from '../../engine/forge/solve-tips'
import { answerValue, checkAnswer, checkModel } from '../../engine/forge/algebra'
import { mystery, options, ordinal, remaining, type Challenge } from '../../engine/forge/challenge'
import type { Picture } from '../../engine/forge/types'
import { letters, stages, substitute, type Run } from './history'
import { Editor } from './Editor'
import { Result } from './Result'
import valley from '../assets/forge-valley.svg'

type Props = {
  challenge: Challenge
  date?: string
  streak: number
  run: Run
  save: (run: Run) => void
  next: (similar: boolean) => void
}
const penalise = new Set(['misconception', 'mismatch', 'extra', 'identity', 'impossible', 'dependent', 'system'])
// Put the given apex at the top of an isosceles sail. For the other
// triangles, a longest side at the base keeps all labels inside the viewBox.
function Triangle({ picture, letter }: { picture: Extract<Picture, { kind: 'triangle' }>; letter: string }) {
  const { angles, degrees } = picture
  const apex = angles[1] === angles[2] ? 0 : degrees.indexOf(Math.max(...degrees))
  const [left, right] = [0, 1, 2].filter(i => i !== apex)
  const radians = (i: number) => degrees[i] * Math.PI / 180
  const sideRatio = Math.sin(radians(right)) / Math.sin(radians(apex))
  const heightRatio = sideRatio * Math.sin(radians(left))
  const base = Math.min(202, 72 / heightRatio)
  const start = 150 - base / 2
  const x = start + base * sideRatio * Math.cos(radians(left))
  const y = 101 - base * heightRatio
  return (
    <>
      <path d={`M${x} ${y}L${start} 101h${base}Z`} />
      <text x={x} y={y - 9}>{substitute(angles[apex], letter)}</text>
      <text x={start} y="121">{substitute(angles[left], letter)}</text>
      <text x={start + base} y="121">{substitute(angles[right], letter)}</text>
    </>
  )
}
function Diagram({ picture, letter }: { picture: Picture; letter: string }) {
  const sub = (s: string) => substitute(s, letter)
  if (picture.kind === 'split') return (
    <div class="ef-split">
      {picture.labels.map((label, i) => <span key={i} style={{ flexGrow: Number(label.match(/\d+/)?.[0] ?? 1) }}>{sub(label)}</span>)}
    </div>
  )
  const rect = picture.kind === 'rectangle'
  const inner = rect && picture.inner
  const labels = rect ? [picture.width, picture.height] : picture.angles
  return (
    <svg class="ef-diagram" role="img" aria-label={(rect ? 'Rectangle with sides ' : 'Triangle with angles ') +
      labels.map(sub).join(', ') +
      (inner ? ' surrounding a pool of ' + inner.width + ' by ' + inner.height : '') + '. Sketch, not to scale.'} viewBox="0 0 300 128">
      {rect ? (
        <>
          <path d="M56 34H191V115H56Z"/>
          {inner && <>
            <path class="ef-pool" d="M71 49H176V100H71Z" />
            <text x="123" y="80">{inner.width} × {inner.height}</text>
          </>}
          <text x="123" y="22">{sub(picture.width)}</text>
          <text x="242" y="80">{sub(picture.height)}</text>
        </>
      ) : <Triangle picture={picture} letter={letter} />}
    </svg>
  )
}

export function Board({ challenge, date, streak, run, save, next }: Props) {
  const { puzzle } = challenge
  const { stage, variable, roundHints } = run
  const tips = stage === 1 ? puzzle.hints.slice(0, 1) : stage === 2 ? puzzle.hints.slice(1) : [solveTip(puzzle)]
  const system = puzzle.equations.length === 2
  const secret = mystery(challenge)
  const choices = options(challenge)
  const available = remaining(secret, run.guesses)
  const last = run.guesses.at(-1)
  const [feedback, setFeedback] = useState('')
  const [notice, setNotice] = useState('')
  const work = useRef<HTMLDivElement>(null)
  const previous = useRef(stage)
  const moveFocus = useRef(false)
  const sub = (text: string) => substitute(text, variable)
  const definition = system ? puzzle.unknown : variable + ' = ' + puzzle.unknown.replace(/^The /, 'the ')
  useLayoutEffect(() => {
    if (previous.current === stage) return
    previous.current = stage
    const panel = work.current!
    const focus = panel.querySelector('input') ?? panel.querySelector('h2')
    focus?.focus({ preventScroll: true })
    // Keep the story and diagram above the keypad in view on a phone.
    const board = panel.parentElement!
    const bounds = board.getBoundingClientRect()
    if (bounds.top < 0 || bounds.bottom > innerHeight) {
      const first = stage === 4 ? panel : board
      first.scrollIntoView({ block: 'start' })
    }
  }, [stage])
  useLayoutEffect(() => {
    const target = feedback ? '.ef-feedback' : stage === 0 && last !== undefined ? '.ef-guide' : ''
    if (target) {
      // A disabled, previously focused tile would otherwise drop Tab after the grid.
      if (moveFocus.current)
        work.current?.querySelector<HTMLButtonElement>('.ef-round button:enabled')?.focus({ preventScroll: true })
      moveFocus.current = false
      work.current?.querySelector(target)?.scrollIntoView({ block: 'nearest' })
    }
  }, [feedback, stage, last, run.misses[stage]])
  useLayoutEffect(() => {
    if (roundHints) work.current?.querySelector('.ef-hint:last-child')?.scrollIntoView({ block: 'nearest' })
  }, [roundHints])
  function miss(message: string, patch: Partial<Run> = {}) {
    moveFocus.current = stage < 2 && Boolean(document.activeElement?.matches('.ef-round button:focus-visible'))
    const misses = [...run.misses]
    misses[stage]++
    setNotice('')
    setFeedback(message)
    save({ ...run, ...patch, misses })
  }
  function advance(message: string, patch: Partial<Run> = {}) {
    setFeedback('')
    setNotice(message)
    save({ ...run, ...patch, roundHints: 0, stage: stage + 1 })
  }
  function guess(n: number) {
    const guesses = [...run.guesses, n]
    if (n === secret.number) advance('Number found! The full story is unlocked.', { guesses })
    else miss('', { guesses })
  }
  function choose(i: number) {
    if (choices[i] === puzzle.unknown) advance('Unknown identified.')
    else miss('Which quantity does the story ask you to find?', { blocked: [...run.blocked, i] })
  }
  function submit() {
    const fields = (stage === 2 ? run.lines : run.values).slice(0, puzzle.equations.length)
    if (fields.some(value => !value.trim())) {
      setFeedback(system ? 'Complete both lines to check.' : 'Enter something to check first.')
      return
    }
    if (stage === 2) {
      const check = checkModel(puzzle, fields, variable)
      if (check.ok) advance(check.message)
      else if (penalise.has(check.kind)) miss(check.message)
      else setFeedback(check.message)
    } else {
      const signs = fields.map(answerValue)
      if (signs.includes('invalid')) {
        setFeedback('Enter a number or fraction without the units. Check your brackets and any division.')
        return
      }
      const good = fields.map((v, i) => checkAnswer(v, puzzle.answers[i]))
      if (good.every(Boolean)) advance('Solved!')
      else if (signs[0] === 'negative' && ['square', 'rectangle', 'path', 'matches'].includes(puzzle.family))
        miss('This quantity must be positive. Check the other root of your quadratic.')
      else if (system && good.some(Boolean)) miss('Check the value of ' + (good[0] ? 'y' : 'x') + ' in both equations.')
      else miss('Try substituting your value into both sides. Do they balance? Enter a number or a fraction.')
    }
  }
  const clueMessage = last !== undefined && last !== secret.number
    ? last + (last < secret.number ? ' is too low. Go higher.' : ' is too high. Go lower.') : ''
  const story = puzzle.story.split(/(\d+(?:\.\d+)?)/g)
  return (
    <div class={'ef-board ef-stage-' + stage}>
      <section class="ef-story" aria-label="Puzzle story">
        <div class="ef-story-inner">
          <div class="ef-meta">
            <span>{date ? 'Daily #' + ordinal(date) : 'Practice'}</span>
            <span class="ef-level">{puzzle.difficulty}</span>
          </div>
          <h2>{puzzle.title}</h2>
          <p>
            {stage === 0 ? (
              <>
                {puzzle.story.slice(0, secret.start)}
                <span class="ef-blank" role="img" aria-label="missing number">?</span>
                {puzzle.story.slice(secret.start + secret.length)}
              </>
            ) : story.map((part, i) => i % 2 ? <strong key={i}>{part}</strong> : part)}
          </p>
          {stage === 4 && run.lines[0] && (
            <div class="ef-model">
              <span><Check size={17} aria-hidden="true" /> Your equation{system && 's'}</span>
              {run.lines.slice(0, puzzle.equations.length).map((text, i) => <div key={i}>{text}</div>)}
            </div>
          )}
          {stage >= 2 && puzzle.picture && <figure><Diagram picture={puzzle.picture} letter={variable} /><figcaption>Sketch only</figcaption></figure>}
        </div>
        <img key={stage} class="ef-valley" src={valley} alt="" width="480" height="270" />
      </section>
      <div class="ef-work" ref={work}>
        <div class="ef-sr" role="status">{notice}</div>
        {stage < 4 && <ol class="ef-stages" aria-label="Your progress">
          {stages.map((s, i) => (
            <li key={s} aria-current={i === stage ? 'step' : undefined} class={i < stage ? 'done' : ''}>
              <b>{i < stage ? <Check size={15} strokeWidth={3} aria-label="Done" /> : i + 1}</b>{s}
            </li>
          ))}
        </ol>}
        <div class="ef-round" key={stage}>
          {stage === 0 && (
            <>
              <h2 tabIndex={-1}>Find the missing number</h2>
              <p class="ef-instruction">Pick a tile that fits the clue. A miss tells you to go higher or lower.</p>
              <div class="ef-clue"><KeyRound size={20} aria-hidden="true" />{secret.clue}</div>
              <div class="ef-numbers">
                {secret.tiles.map(n => {
                  const picked = run.guesses.includes(n)
                  const Arrow = n > secret.number ? ArrowDown : ArrowUp
                  return (
                    <button class={picked ? 'tried' : ''} disabled={!available.includes(n)}
                      key={n} onClick={() => guess(n)}>
                      {n}{picked && <Arrow size={16} aria-label={n < secret.number ? 'Too low' : 'Too high'} />}
                    </button>
                  )
                })}
              </div>
              <p class={'ef-guide' + (last === undefined ? '' : ' guessed')} role="status">
                {clueMessage || 'Several tiles fit. Each miss costs 5 points.'}
              </p>
            </>
          )}
          {stage === 1 && (
            <>
              <h2 tabIndex={-1}>{system ? 'What do x and y mean?' : <>What does <label class="ef-letter">
                <select aria-label="Variable" value={variable} onChange={e => save({ ...run, variable: e.currentTarget.value })}>
                  {letters.map(l => <option value={l} key={l}>{l}</option>)}
                </select>
                <ChevronDown size={16} aria-hidden="true" />
              </label> stand for?</>}</h2>
              <p class="ef-instruction"><strong class="ef-found">{secret.number} unlocked!</strong> Choose the unknown{system ? 's' : ''}.</p>
              <div class="ef-choices">
                {choices.map((text, i) => (
                  <button disabled={run.blocked.includes(i)} key={text} onClick={() => choose(i)}>
                    <b>{'ABC'[i]}</b><span>{text}</span><ArrowRight size={18} aria-hidden="true" />
                  </button>
                ))}
              </div>
            </>
          )}
          {(stage === 2 || stage === 3) && (
            <>
              <h2 tabIndex={-1}>{stage === 2 ? (system ? 'Build two equations' : 'Build your equation') : 'Solve for ' + (system ? 'x and y' : variable)}</h2>
              <p class="ef-definition">{definition}</p>
              {stage === 3 && <div class="ef-confirmed">
                <Check size={19} aria-hidden="true" />
                <div>{run.lines.slice(0, puzzle.equations.length).map((text, i) => <div key={i}>{text}</div>)}</div>
              </div>}
              <Editor key={stage} puzzle={puzzle} run={run} submit={submit} edit={fields => {
                setFeedback('')
                save(stage === 2 ? { ...run, lines: fields } : { ...run, values: fields })
              }} />
              <button class="ef-action" onClick={submit}>
                {stage === 2 ? <Hammer size={19} aria-hidden="true" /> : <Check size={20} aria-hidden="true" />}
                {stage === 2 ? 'Forge equation' : 'Check answer'}{system && 's'}
              </button>
            </>
          )}
          {stage === 4 && <Result streak={streak} run={run} date={date} puzzle={puzzle} next={next} />}
          {stage >= 1 && stage < 4 && (
            <>
              <div role="status">{feedback && <p class="ef-feedback">{feedback}</p>}</div>
              <div class="ef-hintrow">
                <button disabled={roundHints === tips.length} onClick={() => save({ ...run, hints: run.hints + 1, roundHints: roundHints + 1 })}>
                  <Lightbulb size={17} aria-hidden="true" />{roundHints === tips.length ? 'Hints used' : roundHints ? 'Next hint' : 'Get a hint'} · {roundHints}/{tips.length}
                </button>
                <span>−5 per hint</span>
              </div>
              <div aria-live="polite">
                {tips.slice(0, roundHints).map((h, i) => <p class="ef-hint" key={h}><b>{i + 1}.</b> {sub(h)}</p>)}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
