import { ArrowRight, Asterisk, Flame, CalendarDays, Star, ScrollText, BookOpen } from 'lucide-preact'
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
      tone: 'warmup',
      Icon: CalendarDays,
    },
    {
      title: 'Topic support',
      description: 'Find topic questions and solutions from Maths Genie.',
      href: '#topics',
      tone: 'tone1',
      Icon: BookOpen,
    },
  ]
  const exam = {
    title: 'Exam practice',
    description: 'Find official papers and mark schemes.',
    href: '#exam',
    tone: 'tone2',
    Icon: ScrollText,
  }
  const random = {
    title: 'Random exam questions',
    description: 'Pick a grade and try an Edexcel question.',
    href: '#random',
    tone: 'tone0',
    Icon: Asterisk,
  }
  if (level === 3 && spicyQuestions) {
    const spicy = {
      title: spicyQuestions.title,
      description: `Take on harder problems from ${spicyQuestions.provider}.`,
      href: '#spicy',
      tone: 'tone3',
      Icon: Flame,
    }
    cards.push(random, spicy, exam)
  } else {
    cards.push(exam, random)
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
        {cards.map(({ href, title, description, Icon, tone }) => (
          <a key={href} href={href} class={`panel action ${tone}`}>
            {href === '#daily' && (
              <span class="recommended">
                <Star size={14} fill="currentColor" aria-hidden="true" /> Recommended
              </span>
            )}
            <div class="row">
              <span class="badge">
                <Icon aria-hidden="true" />
              </span>
              <ArrowRight aria-hidden="true" size={20} />
            </div>
            <h2>{title}</h2>
            <p>{description}</p>
          </a>
        ))}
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
