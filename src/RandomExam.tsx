import { href } from './sections'
import { CopyLink } from './CopyLink'
import { useLayoutEffect, useRef, useState } from 'preact/hooks'
import { ArrowUpRight, Shuffle } from 'lucide-preact'
import type { Level } from '../engine/index.ts'
import { levels } from './levels'
import { ExamHelp } from './ExamHelp'
import { solutionFor } from './worked'
import { drawQuestion, examQuestions, similarQuestions } from './exam-draw'

export function RandomExam({ level }: { level: Level }) {
  const [pool] = useState(examQuestions)
  const result = useRef<HTMLDivElement>(null)
  const [draw, setDraw] = useState<ReturnType<typeof drawQuestion>>(() => {
    // Restore this tab's draw on Back, without putting attempts into shared links.
    const saved: { id: string; level: Level; grade: number; seen: string[] } | undefined = history.state?.exam
    if (saved && saved.level !== level) {
      return drawQuestion(pool, level, 0, [], Math.random, pool.find((q) => q.id === saved.id))
    }
    const id = saved?.id ?? new URLSearchParams(location.search).get('question')
    const current = pool.find((q) => q.id === id)
    if (!current) return drawQuestion(pool, level, 0)
    const seen = saved ? pool.filter((q) => q !== current && saved.seen.includes(q.id)) : []
    return { grade: saved?.grade ?? current.grade, current, seen: [...seen, current] }
  })
  const q = draw.current
  const solution = solutionFor(q)
  const similar = similarQuestions(pool, level, draw)
  useLayoutEffect(() => {
    const url = new URL(location.href)
    if (url.searchParams.has('question')) url.searchParams.set('question', q.id)
    const exam = { id: q.id, level, grade: draw.grade, seen: draw.seen.map((item) => item.id) }
    history.replaceState({ ...history.state, exam }, '', url)
  }, [draw, level])

  function trySimilar() {
    const current = similar[Math.floor(Math.random() * similar.length)]
    setDraw({ ...draw, current, seen: [...draw.seen, current] })
    result.current?.focus()
  }
  const links = { target: '_blank', rel: 'noopener noreferrer' }
  return (
    <div class="narrow random-exam">
      <div class="share-row">
        <h1>Random exam questions</h1>
        <CopyLink path={href('random') + '?question=' + encodeURIComponent(q.id)} />
      </div>
      <p>Open the Pearson Edexcel GCSE question, try it on paper, then check your method.</p>
      <section class="panel">
        <div class="draw-controls">
          <label>
            Practice grade
            <select
              value={draw.grade}
              onChange={(e) => setDraw(drawQuestion(pool, level, Number(e.currentTarget.value), [], Math.random, q))}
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
        <div ref={result} tabIndex={-1} aria-live="polite" aria-atomic="true" class="draw-result">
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
            View solution (mark scheme) <ArrowUpRight aria-hidden="true" size={17} />
          </a>
        </div>
        <p class="pdf-note">
          Pearson PDFs open in a new tab. See page {q.paperPage} in the paper
          and page {q.schemePage} in the mark scheme for question {q.number}.
          {solution && solution.lastPage > q.paperPage && ` The question continues to page ${solution.lastPage}.`}
        </p>
        {q.paper.answer && (
          <a class="text-button" {...links} href={q.paper.answer.url}>
            Model answers by {q.paper.answer.provider} <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        )}
        <ExamHelp key={q.id} code={q.topicCode} solution={solution} />
        {similar.length > 0 ? (
          <button class="text-button try-similar" onClick={trySimilar}>
            <Shuffle size={17} aria-hidden="true" /> Try another similar question
          </button>
        ) : (
          <p class="similar-note">No more close matches at this difficulty. Reroll to try a different question.</p>
        )}
      </section>
      <p class="pdf-note">
        Question grades are SpawnPoint Maths estimates. Pearson awards grades for the full exam.
      </p>
    </div>
  )
}
