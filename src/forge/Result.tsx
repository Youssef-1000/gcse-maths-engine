import { useState } from 'preact/hooks'
import { ArrowRight, Copy, Share2, Trophy } from 'lucide-preact'
import type { Puzzle } from '../../engine/forge/types'
import { score, stages, substitute, summary, tries, type Run } from './history'

function Share({ text }: { text: string }) {
  const [status, setStatus] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('Result copied')
    } catch {
      setStatus('Select and copy your result')
    }
  }
  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ text })
        return
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return
      }
    }
    await copy()
  }
  return (
    <div class="ef-share">
      <button class="ef-action" onClick={share}><Share2 size={18} aria-hidden="true" />Share result</button>
      <button class="ef-quiet" onClick={copy} aria-label="Copy result" title="Copy result"><Copy size={18} /></button>
      <div role="status">{status}</div>
      {status.startsWith('Select') && <textarea readOnly aria-label="Result to copy" rows={5}
        onFocus={e => e.currentTarget.select()} value={text} />}
    </div>
  )
}

type Props = { streak: number; run: Run; date?: string; puzzle: Puzzle; next: (similar: boolean) => void }
export function Result({ streak, run, date, puzzle, next }: Props) {
  const text = summary(run, date)
  const sub = (s: string) => substitute(s, run.variable)
  return (
    <div class="ef-result">
      <div class="ef-finish"><Trophy size={30} aria-hidden="true" />
        <h2 tabIndex={-1}>{score(run) === 100 ? 'Perfect forge!' : 'Equation forged!'}</h2>
      </div>
      <p class="ef-answer">{puzzle.interpretation}</p>
      <div class="ef-report">
        <div><b>{score(run)}/100</b>Score</div>
        <div><b>{tries(run)}</b>Tries</div>
        <div><b>{run.hints}</b>Hints</div>
      </div>
      <ol class="ef-pattern" aria-label="Attempts by stage">
        {stages.map((name, i) => <li key={name}>
          <div aria-hidden="true">
            {Array.from({ length: Math.min(3, run.misses[i]) }, (_, j) => <i key={j} />)}
            {run.misses[i] > 3 && '…'}<i class="hit" style={{ animationDelay: i * 90 + 'ms' }} />
          </div>
          {name}<span class="ef-sr">, {run.misses[i] + 1} {run.misses[i] ? 'tries' : 'try'}</span>
        </li>)}
      </ol>
      <p class="ef-detail">{run.misses[0] + 1} clue {run.misses[0] ? 'guesses' : 'guess'} · {run.misses[2] + 1} equation {run.misses[2] ? 'tries' : 'try'}</p>
      <Share text={text} />
      <p class="ef-detail">Shares your score and attempts without spoilers.</p>
      <details class="ef-solution" open>
        <summary>How it works</summary>
        {puzzle.equations.map(e => <strong key={e}>{sub(e).replaceAll('*', ' × ').replaceAll('-', ' − ').replaceAll('+', ' + ').replaceAll('=', ' = ').replaceAll('^2', '²')}</strong>)}
        <ol>{puzzle.steps.map(s => <li key={s}>{sub(s)}</li>)}</ol>
      </details>
      <div class="ef-more">
        <button class="ef-action" onClick={() => next(false)}>Next practice puzzle <ArrowRight size={17} /></button>
        <button class="ef-quiet" onClick={() => next(true)}>Try a similar one</button>
      </div>
      {date && <p class="ef-detail">{streak > 0 && <strong>{streak} day streak · </strong>}Next daily puzzle at midnight UK time.</p>}
    </div>
  )
}
