import { useState } from 'preact/hooks'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle,
  Clock,
  Printer,
  ScanSearch,
} from 'lucide-preact'
import type { Study } from './state'
import { levels } from './levels'
import { href, site } from './sections'
import { topicHref } from './topic-links'
import { gcseByCode } from './maths-genie'
import { catalogue } from './exercise-catalogue'
import { prerequisites } from './prerequisites'
import { plan } from '../engine/scroll/model'
import { useBook } from './scroll/store'
import './scroll/plan.css'

const title = (code: string) => gcseByCode.get(code)!.title
export function RevisionPlan({ study }: { study: Study }) {
  const { book, temporary, save } = useBook()
  const [showAll, setShowAll] = useState(false)
  const m = book.feed.model
  const { weak, strengths, check, emerging, level } = plan(m)
  const tier = (level ?? 1) > 1 ? 'Higher' : 'Foundation'
  const ordered: string[] = []
  function prioritise(c: string) {
    if (ordered.includes(c)) return
    const foundation = prerequisites[c].slice(1).find((k) => weak.includes(k))
    if (foundation && !ordered.includes(foundation)) ordered.push(foundation)
    ordered.push(c)
  }
  weak.forEach(prioritise)
  // A harder probe can flag something to assess without displacing a
  // suitable written task. Keep every probe visible under the evidence list.
  const maxGrade = [3, 5, 7, 9][level ?? 1]
  const options = [...check, ...emerging, ...strengths].filter(
    (code) => gcseByCode.get(code)!.grade <= maxGrade,
  )
  // Prefer a matching paper when picking between provisional follow-ups.
  const sameTier = (c: string) => catalogue.some((q) => q.topic === c && q.tier === tier)
  options.sort((a, b) => Number(sameTier(b)) - Number(sameTier(a)))
  const tasks = Array.from(
    new Set([...ordered, ...(options.length ? options : [...check, ...emerging, ...strengths])]),
  )
    .slice(0, 3)
    .map((code) => {
      const [hint, ...before] = prerequisites[code]
      const pre = before.find((k) => weak.includes(k)) ?? before.find((k) => !strengths.includes(k))
      const topic = gcseByCode.get(code)!
      const pack = topic.booklets[0]
      const qs = catalogue.filter((q) => q.topic === code)
      const q = qs.find((q) => q.tier === tier) ?? qs[0]
      const s = m.seen[code]
      const steps = [
        {
          minutes: 3,
          action: pre ? 'Check ' + title(pre) : 'Review the method',
          link: topicHref(pre ?? code),
          detail: hint,
        },
        {
          minutes: 8,
          action: pack ? 'Try three Maths Genie questions' : 'Review the Maths Genie lesson',
          link: pack?.questions ?? topic.lesson!,
          answers: pack?.solutions,
          detail: pack
            ? 'Show every step on paper. Mark your answers and redo any that went wrong.'
            : 'Cover the example, then try it again from memory.',
        },
        {
          minutes: 6,
          action: 'Edexcel ' + q.session + ' · Paper ' + q.paper + ' · Q' + q.number,
          link: './past-papers/edexcel/' + q.id + '/',
          detail:
            (q.tier === tier ? '' : q.tier + ' paper · ') +
            (q.paper[0] === '1' ? 'Non-calculator' : 'Calculator') +
            ' · Try the exam question before opening the worked solution.',
        },
      ].map((step, i) => {
        const key = code + '-' + i + (i === 0 ? '-' + pre : i === 2 ? '-' + q.id : '')
        return { ...step, key, done: (book.tasks[key] ?? -1) >= s.lastError }
      })
      return { code, s, steps }
    })
  const steps = tasks.flatMap((t) => t.steps)
  const remaining = steps.filter((s) => !s.done)
  function list(codes: string[]) {
    return (
      <div class="rp-tags">
        {codes.map((c) => (
          <a key={c} href={topicHref(c)}>
            {title(c)} <ArrowUpRight size={13} />
          </a>
        ))}
      </div>
    )
  }
  const extra = Array.from(new Set([...check, ...emerging]))
  return (
    <div class="wrap rp">
      <div class="rp-menu">
        <a href={href('scroll')}>
          <ArrowLeft size={17} />
          Back to For You
        </a>
        {!!m.count && (
          <button onClick={() => window.print()}>
            <Printer size={17} />
            Print / Save PDF
          </button>
        )}
      </div>
      <div class="rp-banner">
        <div>
          <small>Scroll Revision</small>
          <h1>My revision plan</h1>
          <p>
            {!m.count
              ? 'Answer a few questions anywhere, then come back here for your first study session.'
              : remaining.length
                ? 'Start with the first unchecked task. Bring a pen, paper and calculator.'
                : 'You’ve finished this session. Try another scroll to see what’s next.'}
          </p>
          {steps.length > 0 && (
            <div class="rp-progress">
              <progress
                aria-label="Tasks completed"
                value={steps.length - remaining.length}
                max={steps.length}
              />
              <b>
                {steps.length - remaining.length} of {steps.length} tasks
              </b>
            </div>
          )}
        </div>
      </div>
      <p role="status">
        {temporary
          ? 'Storage unavailable. Save a PDF before leaving this visit.'
          : 'Saved on this browser'}{' '}
        · {m.count} {m.count === 1 ? 'answer' : 'answers'} in For You
      </p>
      <div class="rp-columns">
        <div class="rp-list">
          <div class="rp-heading">
            <h2>Your next session</h2>
            {remaining.length > 0 && (
              <span>
                <Clock size={16} /> About {remaining.reduce((n, s) => n + s.minutes, 0)} min
              </span>
            )}
          </div>
          {!m.count && (
            <div class="rp-card">
              <h3>Let’s find a starting point</h3>
              <p>
                No level to choose. Try a few GCSE questions on the bus, before an exam or when a whole
                worksheet feels too much. Each answer helps us choose a useful next step.
              </p>
              <a class="button" href={href('scroll')}>
                Start Scrolling <ArrowRight size={17} />
              </a>
            </div>
          )}
          {tasks.map(({ code, s, steps }, i) => (
            <article key={code} class="rp-card">
              <small>
                {i + 1} ·{' '}
                {weak.includes(code)
                  ? 'Priority'
                  : check.includes(code)
                    ? 'Check your understanding'
                    : 'Consolidate'}
              </small>
              <h3>
                <a href={topicHref(code)}>
                  {title(code)} <ArrowUpRight size={16} />
                </a>
              </h3>
              <p>
                {weak.includes(code)
                  ? 'This came up more than once. Start small and build back up.'
                  : check.includes(code)
                    ? 'Let’s check this on paper before treating it as a gap.'
                    : 'Build on a skill you’ve used successfully.'}{' '}
                {s.hits} correct from {s.attempts}.
              </p>
              <div class="rp-print">{new URL(topicHref(code), site).href}</div>
              {steps.map(({ action, key, done, link, minutes, detail, answers }) => (
                <div class="rp-step" key={key}>
                  <input
                    type="checkbox"
                    checked={done}
                    aria-label={'Complete ' + title(code) + ' · ' + action}
                    onChange={() =>
                      save({ ...book, tasks: { ...book.tasks, [key]: done ? -1 : m.count } })
                    }
                  />
                  <div>
                    <a href={link} target="_blank" rel="noopener noreferrer">
                      {action} <ArrowUpRight size={14} />
                    </a>
                    <p>
                      {detail}{' '}
                      {answers && (
                        <a target="_blank" rel="noopener noreferrer" href={answers}>
                          Mark your work <ArrowUpRight size={14} />
                        </a>
                      )}
                    </p>
                  </div>
                  <small>{minutes} min</small>
                </div>
              ))}
            </article>
          ))}
          {m.count > 0 && (
            <p>
              After your written session, try a few more questions. A new mistake reopens the related
              tasks.
            </p>
          )}
        </div>
        <aside>
          <div class="rp-card rp-level">
            <small>Suggested starting level</small>
            <h2>{level !== undefined ? levels[level].name : 'Still exploring'}</h2>
            <p>
              {level !== undefined
                ? 'Use this as a guide for choosing practice. You can always change level. It doesn’t predict your GCSE grade.'
                : 'We’ll suggest a level after at least 12 answers across different topics. Multiple-choice answers need more checks.'}
            </p>
            {level !== undefined && (
              <a class="button" href={href('dashboard')} onClick={() => study.select(level)}>
                Use {levels[level].name} <ArrowRight size={17} />
              </a>
            )}
          </div>
          <div class="rp-card">
            <h3>
              <BookOpen size={20} />
              Priority topics
            </h3>
            {weak.length ? (
              list(weak)
            ) : (
              <p>No repeated gaps identified yet. One slip isn’t enough to decide.</p>
            )}
            <h3>
              <CheckCircle size={20} />
              Strengths
            </h3>
            {strengths.length ? list(strengths) : <p>Repeated correct answers will show up here.</p>}
            <h3>
              <ScanSearch size={20} />
              Needs more evidence
            </h3>
            {extra.length ? (
              <>
                {list(extra.slice(0, 5))}
                {extra.length > 5 && (
                  <>
                    <button
                      class="rp-more"
                      aria-controls="other-topics"
                      aria-expanded={showAll}
                      onClick={() => setShowAll(!showAll)}
                    >
                      {showAll ? 'Show fewer topics' : 'See ' + (extra.length - 5) + ' more'}
                    </button>
                    <div id="other-topics" hidden={!showAll}>
                      {list(extra.slice(5))}
                    </div>
                  </>
                )}
              </>
            ) : (
              <p>We’ll check more skills as you scroll.</p>
            )}
          </div>
          <p>
            The more you answer, the better your plan can reflect what you know. Formula Recall has its
            own memory schedule.
          </p>
          <a class="button" href={href('scroll')}>
            Continue scrolling <ArrowRight size={18} />
          </a>
        </aside>
      </div>
    </div>
  )
}
