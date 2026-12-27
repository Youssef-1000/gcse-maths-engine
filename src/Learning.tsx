import { boardNames, type ExamBoard } from './timetables'
import { href } from './sections'
import { ArrowRight, Asterisk, Flame, CalendarDays, Star, ScrollText, BookOpen } from 'lucide-preact'
import type { Level, Question } from '../engine/index.ts'
import { levels } from './levels'
import { resources } from './resources'

const spicyQuestions = resources.find((r) => r.type === 'challenge')

export function Dashboard({ level, board }: { level: Level; board: ExamBoard }) {
  const { name, grades, focus, image, Diagram } = levels[level]
  const cards = [
    {
      title: 'Daily warm-up',
      description: 'Try today’s Corbettmaths 5-a-day.',
      href: href('daily'),
      tone: 'warmup',
      Icon: CalendarDays,
    },
    {
      title: 'Topic support',
      description: board === 'igcse'
        ? 'Find iGCSE Maths A questions and solutions from Maths Genie.'
        : 'Find topic questions and solutions from Maths Genie.',
      href: href('topics'),
      tone: 'tone1',
      Icon: BookOpen,
    },
    {
      title: 'Random exam questions',
      description: board === 'edexcel'
        ? 'Pick a grade and try an Edexcel question.'
        : 'Try Edexcel GCSE questions for extra practice.',
      href: href('random'),
      tone: 'tone0',
      Icon: Asterisk,
    },
  ]
  if (level === 3 && spicyQuestions) {
    cards.push({
      title: spicyQuestions.title,
      description: `Take on harder problems from ${spicyQuestions.provider}.`,
      href: href('spicy'),
      tone: 'tone3',
      Icon: Flame,
    })
  }
  cards.push({
    title: 'Exam practice',
    description: `Find ${boardNames[board]} papers and mark schemes.`,
    href: href('exam'),
    tone: 'tone2',
    Icon: ScrollText,
  })
  return (
    <>
      <div class={`welcome tone${level}`}>
        <img src={image} alt="" />
        <Diagram />
        <div>
          <strong>
            {name} · Grades {grades}
          </strong>
          <h1>What are you looking for today?</h1>
          <p>{focus}</p>
        </div>
      </div>
      <div class="cards dashboard-cards">
        {cards.map(({ href, title, description, Icon, tone }) => (
          <a key={href} href={href} class={`panel action ${tone}`}>
            {tone === 'warmup' && (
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
      <a href={href('boundaries')} class="text-button">Grade boundary explorer <ArrowRight size={17} aria-hidden="true" /></a>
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
