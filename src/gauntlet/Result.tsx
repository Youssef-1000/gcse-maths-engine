import { useEffect, useState } from 'preact/hooks'
import { ChevronRight, Repeat2 } from 'lucide-preact'
import { Share } from './Share'
import { TopicLink } from './Review'
import type { Question } from '../../engine/gauntlet/types'
import { clean, duration, elapsed, lives, nextMidnight, pattern, reached, worlds, type Run, type Stats } from './run'
import crown from '../assets/gauntlet.svg'

export function Timer({ run, date }: { run: Run; date?: string }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  return <time>{date ? duration(nextMidnight(date) - now + 999, true) : duration(elapsed(run, now))}</time>
}

type Props = {
  run: Run; date: string; stats: Stats; q: Question
  review: (i: number) => void; practice: () => void
}

export function Result({ run, date, stats, q, review, practice }: Props) {
  const won = run.cleared === 9
  const grade = reached(run)
  return (
    <section class="g-result g-panel">
      {won && <img class="g-crown" src={crown} alt="" />}
      <div class="g-eyebrow">{won ? 'Gauntlet conquered' : 'Game over · ' + worlds[grade - 1]}</div>
      <h2 tabIndex={-1}>{won ? 'Grade 9 Champion' : 'You reached Grade ' + grade}</h2>
      <p class="g-sub">{won && lives(run) === 3 && 'Perfect run · '}{run.cleared}/9 grades completed</p>
      <div class="g-pattern" role="group" aria-label="Attempts by grade">
        {pattern(run).map((colour, i) => {
          const attempt = run.misses[i].length + 1
          const result = i < run.cleared ? 'passed on attempt ' + attempt : i === run.cleared ? 'eliminated' : 'locked'
          const label = 'Grade ' + (i + 1) + ', ' + result
          return <span key={i} role="img" aria-label={label} title={label} data-colour={colour}>
            {i < run.cleared ? attempt : i === run.cleared ? '×' : '–'}
          </span>
        })}
      </div>
      <dl class="g-numbers">
        <div><dt>Lives left</dt><dd>{lives(run)}/3</dd></div>
        <div><dt>Time</dt><dd>{duration(elapsed(run))}</dd></div>
        <div><dt>First try</dt><dd>{Math.round(100 * clean(run) / grade)}%</dd></div>
        <div><dt>Day streak</dt><dd>{stats.streak}</dd></div>
        <div><dt>Best grade</dt><dd>{stats.best}</dd></div>
        <div><dt>Next game</dt><dd><Timer date={date} run={run} /></dd></div>
      </dl>
      {!won && <div class="g-revision">
        <h3>{q.topic}</h3>
        <p>See how to tackle Grade {grade}, then try a fresh question on the same skill.</p>
      </div>}
      <button class="g-solution" onClick={() => review(grade - 1)}>
        {won ? 'View worked solutions' : 'View worked solution'}<ChevronRight size={18} />
      </button>
      {!won && <div class="g-links">
        <TopicLink q={q} /><button class="g-secondary" onClick={practice}><Repeat2 size={16}/>Try similar questions</button>
      </div>}
      <Share date={date} run={run} streak={stats.streak} />
    </section>
  )
}
