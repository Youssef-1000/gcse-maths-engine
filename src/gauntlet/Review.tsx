import { useState } from 'preact/hooks'
import { BookOpen, Check } from 'lucide-preact'
import type { Question } from '../../engine/gauntlet/types'
import { Problem } from './Challenge'
import { duration, elapsed, lives, type History, type Stats } from './run'

export function Statistics({ history, stats }: { history: History; stats: Stats }) {
  const [tab, select] = useState('Stats')
  const { dates, wins, distribution, longest, best, total, perfect, streak, achievements, sorted } = stats
  const games = dates.length
  const strongest = sorted[0]
  const weakest = sorted.at(-1)
  return <>
    <div class="g-tabs">
      {['Stats', 'Achievements', 'History'].map(t => <button key={t} aria-pressed={tab === t} onClick={() => select(t)}>{t}</button>)}
    </div>
    {tab === 'Stats' && <>
      <dl class="g-numbers">
        {[
          ['Challenges tried', games], ['Completion rate', games ? Math.round(100 * wins / games) + '%' : '–'],
          ['Avg. cleared', games ? (total / games).toFixed(1) : '–'],
          ['Current streak', streak], ['Best streak', longest], ['Perfect runs', perfect],
        ].map(([label, count]) => <div key={label}><dt>{label}</dt><dd>{count}</dd></div>)}
      </dl>
      <h3>Highest grade reached</h3>
      <div class="g-bars">{distribution.map((n, i) => (
        <div key={i} aria-label={'Grade ' + (i + 1) + ', ' + n + (n === 1 ? ' challenge' : ' challenges')}>
          <b>{n}</b><i style={{ height: Math.max(2, n / Math.max(1, ...distribution) * 70) }} />{i + 1}
        </div>
      ))}</div>
      {strongest && weakest && strongest.rate !== weakest.rate ? <>
        <h3>First-try accuracy by topic</h3>
        <p>Strongest · {strongest.topic} ({strongest.first}/{strongest.played})</p>
        <p>Weakest · {weakest.topic} ({weakest.first}/{weakest.played})</p>
      </> : <p>Play more topics to see where your first-try accuracy differs.</p>}
      <p class="g-note">Your best so far is {best ? 'Grade ' + best : 'still to come'}. Starting a run counts towards your streak. Progress is kept on this browser.</p>
    </>}
    {tab === 'Achievements' && <ul class="g-badges">
      {achievements.map(([icon, name, goal, earned]) => <li key={name}>
        <span aria-hidden="true">{icon}</span><div><b>{name}</b><p>{goal}</p></div>
        {earned ? <Check aria-label="Unlocked" /> : <small>Locked</small>}
      </li>)}
    </ul>}
    {tab === 'History' && (dates.length === 0 ? <p>Start your first run to build your history.</p> :
      dates.map(d => {
        const run = history[d]
        return <p class="g-history" key={d}><b>{d}</b> {run.cleared}/9 · {lives(run)} ♥ · {run.ended ? duration(elapsed(run)) : 'Unfinished'}</p>
      }))}
  </>
}

export function TopicLink({ q }: { q: Question }) {
  return <a class="g-secondary" href={'./topics/' + q.slug + '/'}><BookOpen size={17} /> Revise this topic</a>
}

export function Review({ questions, index, select, limit, misses }: {
  questions: Question[]; index: number; select: (i: number) => void; limit: number; misses: string[][]
}) {
  const q = questions[index]
  return (
    <>
      <div class="g-tabs" aria-label="Choose a worked solution">
        {questions.slice(0, limit).map((question, i) => (
          <button key={i} onClick={() => select(i)} aria-pressed={index === i} aria-label={'Review Grade ' + question.grade}>{i + 1}</button>
        ))}
      </div>
      <h3>Grade {q.grade} · {q.topic}</h3>
      {misses[index].length > 0 && <div class="g-misses">Your attempts {misses[index].map((a, i) => <s key={i}>{a}</s>)}</div>}
      <Problem q={q} />
      <Working q={q} />
      <div class="g-links"><TopicLink q={q} /></div>
    </>
  )
}
function Working({ q }: { q: Question }) {
  return <>
    <ol class="g-working">{q.steps.map((line, i) => <li key={i}>{line}</li>)}</ol>
    <p class="g-final">Answer · {q.unit === '£' && '£'}{q.answer}{q.unit !== '£' && q.unit && ' ' + q.unit}</p>
  </>
}

export const formatHelp = (q: Question) => q.variable
  ? 'Enter an expression in ' + q.variable + '. Check the brackets and signs. No life lost.'
  : 'Enter a number or a fraction like 3/4, without units. No life lost.'
