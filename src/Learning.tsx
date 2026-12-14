import { ArrowRight, ArrowUpRight, CalendarDays, Star, ScrollText, BookOpen } from 'lucide-preact'
import type { Level, Question } from '../engine/index.ts'
import { levels } from './levels'
import type { Resource } from './resources'

export function Dashboard({ level }: { level: Level }) {
  const cards = [
    {
      title: 'Daily warm-up',
      description: 'Try today’s Corbettmaths 5-a-day.',
      to: 'daily',
      Icon: CalendarDays,
    },
    {
      title: 'Topic support',
      description: 'Find topic questions and solutions from Maths Genie.',
      to: 'topics',
      Icon: BookOpen,
    },
    {
      title: 'Exam practice',
      description: 'Find official papers and mark schemes.',
      to: 'exam',
      Icon: ScrollText,
    },
  ]
  return (
    <>
      <div class={`welcome tone${level}`}>
        <img src={levels[level].image} alt="" />
        <div>
          <strong>
            {levels[level].name} · Grades {levels[level].grades}
          </strong>
          <h1>What are you looking for today?</h1>
          <p>{levels[level].focus}</p>
        </div>
      </div>
      <div class="cards dashboard-cards">
        {cards.map(({ to, title, description, Icon }, i) => (
          <a key={to} href={'#' + to} class={`panel action ${to === 'daily' ? 'warmup' : 'tone' + i}`}>
            {to === 'daily' && (
              <span class="recommended">
                <Star size={14} fill="currentColor" aria-hidden="true" /> Recommended
              </span>
            )}
            <div class="row">
              <span class="badge">
                <Icon />
              </span>
              <ArrowRight size={20} />
            </div>
            <h2>{title}</h2>
            <p>{description}</p>
          </a>
        ))}
      </div>
    </>
  )
}

export function External({ resource }: { resource: Resource }) {
  return (
    <a class="external" href={resource.url} target="_blank" rel="noopener noreferrer">
      <div>
        <strong>{resource.title}</strong>
        <p>{resource.attribution} · Opens in a new tab</p>
      </div>
      <ArrowUpRight size={20} />
    </a>
  )
}

export function Solution({ q }: { q: Question }) {
  return (
    <div class="solution">
      <ol>
        {q.steps.map((step, i) => (
          <li key={i}>{step}</li>
        ))}
      </ol>
      <strong>
        Answer: {q.unit === '£' && '£'}
        {q.answer}
        {q.unit !== '£' && q.unit && ' ' + q.unit}
      </strong>
    </div>
  )
}
