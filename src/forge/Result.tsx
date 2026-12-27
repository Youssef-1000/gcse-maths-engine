import { Share } from '../GameShare'
import { Trophy } from 'lucide-preact'
import type { Puzzle } from '../../engine/forge/types'
import { score, stages, substitute, summary, tries, type Run } from './history'

type Props = { streak: number; run: Run; date: string; puzzle: Puzzle }
export function Result({ streak, run, date, puzzle }: Props) {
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
      {date && <p class="ef-detail">{streak > 0 && <strong>{streak} day streak · </strong>}Next daily puzzle at midnight UK time.</p>}
    </div>
  )
}
