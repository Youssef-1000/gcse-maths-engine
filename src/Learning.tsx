import { ArrowRight, ArrowUpRight, Flame, CalendarDays, Star, ScrollText, BookOpen } from 'lucide-preact'
import type { Level, Question } from '../engine/index.ts'
import { levels } from './levels'
import { resources } from './resources'

const spicyQuestions = resources.find((r) => r.type === 'challenge')

export function Dashboard({ level }: { level: Level }) {
  const cards = [
    {
      title: 'Daily warm-up',
      description: 'Try today’s Corbettmaths 5-a-day.',
      href: '#daily',
      Icon: CalendarDays,
    },
    {
      title: 'Topic support',
      description: 'Find topic questions and solutions from Maths Genie.',
      href: '#topics',
      Icon: BookOpen,
    },
    {
      title: 'Exam practice',
      description: 'Find official papers and mark schemes.',
      href: '#exam',
      Icon: ScrollText,
    },
  ]
  if (level === 3 && spicyQuestions) {
    cards.push({
      title: spicyQuestions.title,
      description: `Take on harder problems from ${spicyQuestions.provider}.`,
      href: spicyQuestions.url,
      Icon: Flame,
    })
  }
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
        {cards.map(({ href, title, description, Icon }, i) => {
          const external = href === spicyQuestions?.url
          return (
            <a
              key={href}
              href={href}
              target={external ? '_blank' : undefined}
              rel={external ? 'noopener noreferrer' : undefined}
              class={`panel action ${href === '#daily' ? 'warmup' : 'tone' + i}`}
            >
              {href === '#daily' && (
                <span class="recommended">
                  <Star size={14} fill="currentColor" aria-hidden="true" /> Recommended
                </span>
              )}
              <div class="row">
                <span class="badge">
                  <Icon aria-hidden="true" />
                </span>
                {external ? (
                  <ArrowUpRight role="img" aria-label="Opens in a new tab" size={20} />
                ) : (
                  <ArrowRight aria-hidden="true" size={20} />
                )}
              </div>
              <h2>{title}</h2>
              <p>{description}</p>
            </a>
          )
        })}
      </div>
    </>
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
