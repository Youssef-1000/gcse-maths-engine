import { Reset } from './scroll/Reset'
import { useState } from 'preact/hooks'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle,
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
  const { book, temporary, reset } = useBook()
  const [showAll, setShowAll] = useState(false)
  const m = book.feed.model
  if (!m.count) {
    return (
      <div class="wrap rp">
        <div class="rp-banner rp-start">
          <div>
            <small>My revision plan</small>
            <h1>Where should I start?</h1>
            <p>
              Answer a few questions in Scroll Revision. We’ll use your answers to suggest
              topics to practise and exam questions with worked solutions.
            </p>
            <a class="button" href={href('scroll')}>
              Try Scroll Revision <ArrowRight size={18} />
            </a>
          </div>
        </div>
        <p>
          Already have a topic in mind? <a class="text-button" href={href('topics')}>Browse topics</a>
        </p>
        {temporary && <p role="status">Storage unavailable. Your plan lasts for this visit.</p>}
        {(book.Foundation.model.count > 0 || book.Higher.model.count > 0 || book.selectedLevel !== undefined) && (
          <Reset reset={reset} />
        )}
      </div>
    )
  }
  const { weak, strengths, check, emerging, level } = plan(m)
  const practice = study.chosen ? study.level : 1
  const tier = practice > 1 ? 'Higher' : 'Foundation'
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
  const maxGrade = [3, 5, 7, 9][practice]
  const options = [...check, ...emerging, ...strengths].filter(
    (code) => gcseByCode.get(code)!.grade <= maxGrade,
  )
  // Prefer a matching paper when picking between provisional follow-ups.
  const sameTier = (c: string) => catalogue.some((q) => q.topic === c && q.tier === tier)
  options.sort((a, b) => Number(sameTier(b)) - Number(sameTier(a)))
  const suggestions = Array.from(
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
      return { code, s, hint, pre, pack, topic, q }
    })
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
        <button onClick={() => window.print()}>
          <Printer size={17} />
          Print / Save PDF
        </button>
      </div>
      <div class="rp-banner">
        <div>
          <small>Scroll Revision</small>
          <h1>My revision plan</h1>
          <p>
            Your answers point to these topics. Explore the methods, practice questions and worked
            solutions whenever you’re ready.
          </p>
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
            <h2>Where to focus</h2>
          </div>
          {suggestions.map(({ code, s, hint, pre, pack, topic, q }) => (
            <article key={code} class="rp-card">
              <small>
                {weak.includes(code)
                  ? 'Priority topic'
                  : check.includes(code)
                    ? 'Worth another look'
                    : 'Build on this'}
              </small>
              <h3>
                <a href={topicHref(code)}>
                  {title(code)} <ArrowUpRight size={16} />
                </a>
              </h3>
              <p>
                {weak.includes(code)
                  ? 'You’ve found this tricky more than once.'
                  : check.includes(code)
                    ? 'More examples will help us see how confident you are.'
                    : 'You’ve used this skill successfully.'}{' '}
                {s.hits} correct from {s.attempts}.
              </p>
              <div class="rp-print">{new URL(topicHref(code), site).href}</div>
              <div class="rp-hint">
                {pre && (
                  <a href={topicHref(pre)}>
                    Useful first · {title(pre)} <ArrowUpRight size={14} />
                  </a>
                )}
                <p>{hint}</p>
              </div>
              <div class="rp-resources">
                <a href={pack?.questions ?? topic.lesson!} target="_blank" rel="noopener noreferrer">
                  Maths Genie {pack ? 'questions' : 'lesson'} <ArrowUpRight size={14} />
                </a>
                {pack && (
                  <a href={pack.solutions} target="_blank" rel="noopener noreferrer">
                    Maths Genie solutions <ArrowUpRight size={14} />
                  </a>
                )}
                <a
                  href={'./past-papers/edexcel/' + q.id + '/'}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Edexcel {q.session} · Paper {q.paper} · Q{q.number} <ArrowUpRight size={14} />
                  <small>
                    {q.tier} · {q.paper[0] === '1' ? 'Non-calculator' : 'Calculator'} · Worked solution
                  </small>
                </a>
              </div>
            </article>
          ))}
        </div>
        <aside>
          <div class="rp-card rp-level">
            <small>Suggested starting level</small>
            <h2>{level !== undefined ? levels[level].name : 'Still exploring'}</h2>
            <p>
              {level !== undefined
                ? study.automatic
                  ? 'Your practice level updates automatically. Choose a level to keep it fixed.'
                  : `Your practice level is set to ${levels[study.level].name}. Switch to Auto to follow this estimate.`
                : 'We’ll suggest a level after at least 12 answers across different topics. Multiple-choice answers need more checks.'}
            </p>
            {level !== undefined && (
              <a class="button" href={href('dashboard')} onClick={study.followEstimate}>
                {study.automatic ? 'Open dashboard' : 'Switch to Auto'} <ArrowRight size={17} />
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
          <Reset reset={reset} />
        </aside>
      </div>
    </div>
  )
}
