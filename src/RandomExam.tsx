import { href } from './sections'
import { CopyLink } from './CopyLink'
import { useState } from 'preact/hooks'
import { ArrowUpRight, Shuffle } from 'lucide-preact'
import type { Level } from '../engine/index.ts'
import { levels } from './levels'
import { drawQuestion, examQuestions } from './exam-draw'

export function RandomExam({ level }: { level: Level }) {
  const [pool] = useState(examQuestions)
  const [draw, setDraw] = useState(() => {
    const id = new URLSearchParams(location.search).get('question')
    const current = id && pool.find(q => q.id === id)
    return current ? { grade: current.grade, current, seen: [current] } : drawQuestion(pool, level, 0)
  })
  const q = draw.current
  const links = { target: '_blank', rel: 'noopener noreferrer' }
  return (
    <div class="narrow random-exam">
      <div class="share-row">
        <h1>Random exam questions</h1>
        <CopyLink path={href('random') + '?question=' + encodeURIComponent(q.id)} />
      </div>
      <p>Try a Pearson Edexcel GCSE Maths question at {levels[level].name} level or choose a grade.</p>
      <section class="panel">
        <div class="draw-controls">
          <label>
            Practice grade
            <select
              value={draw.grade}
              onChange={(e) => setDraw(drawQuestion(pool, level, Number(e.currentTarget.value)))}
            >
              <option value={0}>Grades {levels[level].grades} · My level</option>
              {Array.from({ length: 9 }, (_, i) => (
                <option key={i} value={i + 1}>
                  Grade {i + 1}
                </option>
              ))}
            </select>
          </label>
          <button
            class="text-button"
            onClick={() => setDraw(drawQuestion(pool, level, draw.grade, draw.seen))}
          >
            <Shuffle size={18} aria-hidden="true" /> Reroll
          </button>
        </div>
        <div aria-live="polite" aria-atomic="true" class="draw-result">
          <small>
            Estimated grade {q.grade} · {q.marks} {q.marks === 1 ? 'mark' : 'marks'}
          </small>
          <h2>
            Question {q.number} · {q.topic}
          </h2>
          <p>
            {q.session} · {q.tier} · Paper {q.paper.number} ·{' '}
            <span class="calculator-type">{q.paper.type}</span>
          </p>
        </div>
        <div class="booklet-links">
          <a class="button" {...links} href={q.questionUrl}>
            Open question <ArrowUpRight aria-hidden="true" size={17} />
          </a>
          <a class="button" {...links} href={q.solutionUrl}>
            View solution <ArrowUpRight aria-hidden="true" size={17} />
          </a>
        </div>
        <p class="pdf-note">
          Pearson PDFs open in a new tab. If your viewer starts at the cover, go to page {q.paperPage} in
          the paper or page {q.schemePage} in the mark scheme and look for question {q.number}.
        </p>
        {q.paper.answer && (
          <a class="text-button" {...links} href={q.paper.answer.url}>
            Model answers by {q.paper.answer.provider} <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        )}
      </section>
      <p class="pdf-note">
        Question grades are SpawnPoint Maths estimates. Pearson awards grades for the full exam.
      </p>
    </div>
  )
}
