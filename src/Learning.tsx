import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronRight,
  Flag,
  Map,
  Search,
  SlidersHorizontal,
  Target,
  ScrollText,
  BookOpen,
} from 'lucide-preact'
import { useState } from 'preact/hooks'
import { generate, topics, type Level, type Question, type Topic } from '../engine/index.ts'
import { catalog } from './catalog'
import { levels } from './levels'
import { resources, type Resource } from './resources'
import type { Study } from './state'

export function Dashboard({ level, progress }: Study) {
  const cards = [
    {
      title: 'Daily warm-up',
      description: 'Start with five mixed questions.',
      to: 'daily',
      Icon: CalendarDays,
    },
    {
      title: 'Topic support',
      description: 'Struggling with a particular topic?',
      to: 'topics',
      Icon: BookOpen,
    },
    {
      title: 'Exam practice',
      description: 'Find official papers and mark schemes.',
      to: 'exam',
      Icon: ScrollText,
    },
    {
      title: 'Challenge yourself',
      description: 'Tackle three problems step by step.',
      to: 'challenge',
      Icon: Flag,
    },
    {
      title: 'Find your weaknesses',
      description: 'Use the diagnostic to plan your next step.',
      to: 'diagnostic',
      Icon: Target,
    },
    {
      title: 'Custom practice',
      description: 'Choose your topics and number of questions.',
      to: 'practice',
      Icon: SlidersHorizontal,
    },
  ]
  const next = topics.find((topic) => !progress.mastered.includes(topic))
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
      <div class="cards">
        {cards.map(({ to, title, description, Icon }, i) => (
          <a key={to} href={'#' + to} class={`panel action tone${i % 4}`}>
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
      <section class="panel roadmap">
        <div class="row">
          <h2>
            <Map />
            Revision roadmap
          </h2>
          <a href="#roadmap" class="text-button">
            View checklist <ArrowRight size={18} />
          </a>
        </div>
        <p>
          {progress.mastered.length} of 6 skills mastered · {progress.correct} correct from{' '}
          {progress.attempted} practice attempts
        </p>
        {next ? (
          <a class="text-button" href={'#topic/' + next}>
            Suggested next skill · {catalog[next].skills[level]} <ChevronRight size={16} />
          </a>
        ) : (
          <p>You've checked off every skill here. Try a challenge or move up a level.</p>
        )}
      </section>
    </>
  )
}

export function Roadmap({ level, progress, toggle, temporary }: Study) {
  return (
    <div class="narrow">
      <h1>Revision roadmap</h1>
      <p>
        Tick a skill when you can explain it and solve questions without help. Each level has its own
        checklist.
      </p>
      <section class="panel">
        <h2>
          {levels[level].name} · {progress.mastered.length} of 6
        </h2>
        <progress value={progress.mastered.length} max="6" aria-label="Skills mastered" />
        {topics.map((topic) => (
          <div class="row skill" key={topic}>
            <label class="check">
              <input
                type="checkbox"
                checked={progress.mastered.includes(topic)}
                onChange={() => toggle(topic)}
              />
              {catalog[topic].skills[level]}
            </label>
            <a
              class="text-button"
              href={'#topic/' + topic}
              aria-label={'Study ' + catalog[topic].skills[level]}
            >
              Study <ChevronRight size={16} />
            </a>
          </div>
        ))}
      </section>
      <p>
        {temporary
          ? 'Progress is available for this visit only.'
          : 'Progress stays in this browser. Clearing site data resets it.'}
      </p>
    </div>
  )
}

export function Topics({
  level,
  search,
  select,
}: {
  level: Level
  search: boolean
  select: Study['select']
}) {
  const [value, setValue] = useState('')
  const matches = topics.filter((t) => {
    const { title, category, skills } = catalog[t]
    return [title, category, ...skills].join(' ').toLowerCase().includes(value.trim().toLowerCase())
  })
  return (
    <>
      <h1>{search ? 'Search topics' : 'Topic support'}</h1>
      <p>Explore six topic areas. Each has a worked example and practice at your level.</p>
      <label class="find">
        <Search size={20} />
        <input
          type="search"
          placeholder="Try percentages or algebra"
          aria-label="Search topics"
          value={value}
          onInput={(e) => setValue(e.currentTarget.value)}
        />
      </label>
      <div role="status">
        {!matches.length && (
          <p>
            No matching topics yet.{' '}
            <button class="text-button" onClick={() => setValue('')}>
              Show all topics
            </button>
          </p>
        )}
      </div>
      <div class="cards">
        {matches.map((topic) => {
          const { title, category, Icon, skills } = catalog[topic]
          const match = skills.findIndex((skill) =>
            skill.toLowerCase().includes(value.trim().toLowerCase()),
          )
          const target =
            value.trim() &&
            match !== -1 &&
            !skills[level].toLowerCase().includes(value.trim().toLowerCase())
              ? match
              : level
          return (
            <a
              key={topic}
              class={`panel action tone${topics.indexOf(topic) % 4}`}
              href={'#topic/' + topic}
              onClick={() => select(target as Level)}
            >
              <div class="row">
                <span class="badge">
                  <Icon />
                </span>
                <ChevronRight size={20} />
              </div>
              <small>{category}</small>
              <h2>{title}</h2>
              <p>
                {skills[target]} {target !== level && '· ' + levels[target].name}
              </p>
            </a>
          )
        })}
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

export function TopicPage({
  level,
  topic,
  select,
}: {
  level: Level
  topic: Topic
  select: Study['select']
}) {
  const { category, title, skills, tips } = catalog[topic]
  const [seed, setSeed] = useState(123)
  const [example] = generate([topic], level, 1, seed)
  const links = resources.filter(
    (r) => r.type === 'lessons' || (r.type === 'tool' && r.topic === category),
  )
  return (
    <div class="narrow">
      <a class="text-button" href="#topics">
        All topics <ChevronRight size={16} /> {category}
      </a>
      <h1>{title}</h1>
      <div class="skill-tabs">
        {skills.map((skill, i) => (
          <button key={skill} aria-pressed={level === i} onClick={() => select(i as Level)}>
            <small>{levels[i].name}</small>
            {skill}
          </button>
        ))}
      </div>
      <h2>{skills[level]}</h2>
      <p>{tips[level]}</p>
      <section class="panel">
        <div class="row">
          <h2>Worked example</h2>
          <button class="text-button" onClick={() => setSeed(seed + 1)}>
            New example
          </button>
        </div>
        <p class="question">{example.prompt}</p>
        <Solution q={example} />
        <a class="button" href={'#drill/' + topic}>
          Practise this skill <ArrowRight size={18} />
        </a>
      </section>
      {!!links.length && (
        <section class="panel">
          <h2>More help</h2>
          <p>
            Look for “{skills[level]}” in the revision lists. Choose materials around grades{' '}
            {levels[level].grades}.
          </p>
          {links.map((resource) => (
            <External key={resource.url} resource={resource} />
          ))}
        </section>
      )}
    </div>
  )
}
