import { useEffect, useState } from 'preact/hooks'
import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-preact'
import { href } from './routes'
import type { Study } from './state'
import { boardNames, nextExam, ukDate, type ExamBoard } from './timetables'
import './countdown.css'

export function BoardPicker({ board, setBoard }: Pick<Study, 'board' | 'setBoard'>) {
  return (
    <label class="board-picker">
      Exam board
      <span class="picker">
        <select value={board} onChange={(e) => setBoard(e.currentTarget.value as ExamBoard)}>
          {Object.entries(boardNames).map(([id, name]) => (
            <option key={id} value={id}>{name}</option>
          ))}
        </select>
        <ChevronDown size={17} aria-hidden="true" />
      </span>
    </label>
  )
}

const shortDate = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC',
})

export function ExamCountdown({ study }: { study: Study }) {
  const [today, setToday] = useState(() => ukDate(new Date()))
  useEffect(() => {
    const refresh = () => setToday(ukDate(new Date()))
    const timer = window.setInterval(refresh, 60_000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  const exam = nextExam(study.board, today)
  return (
    <section class="countdown" aria-labelledby="countdown-title">
      <div class="row">
        <h2 id="countdown-title">Exam countdown</h2>
        <BoardPicker board={study.board} setBoard={study.setBoard} />
      </div>
      {study.temporary && (
        <p role="status">Browser storage unavailable. Your choices will last for this visit.</p>
      )}
      {exam ? (
        <div class="exam-calendar">
          <div class="next-exam">
            <div aria-live="polite" aria-atomic="true">
              <p>{exam.name} · UK · {exam.code}</p>
              <h3>
                {exam.days === 0 ? (
                  <>Paper {exam.next + 1} <strong>today</strong></>
                ) : (
                  <><strong>{exam.days} {exam.days === 1 ? 'day' : 'days'}</strong> until Paper {exam.next + 1}</>
                )}
              </h3>
            </div>
            <svg class="checkpoint-route" viewBox="0 0 110 90" aria-hidden="true">
              <path d="M10 75C17 48 78 80 64 55Q58 46 38 42C6 33 53 16 88 28" fill="none"
                stroke="currentColor" stroke-width="2.5" stroke-dasharray="4 5" stroke-linecap="round" />
              <circle cx="10" cy="75" r="6" fill="currentColor" />
              <circle cx="64" cy="55" r="5" fill="var(--surface)" stroke="currentColor" stroke-width="3" />
              <path d="M88 30V4" stroke="var(--ink)" stroke-width="3" />
              <path d="M89 5q7-3 18 0l-4 6 3 6q-7-4-17 0Z" fill="#f0793f" />
            </svg>
          </div>
          <ol aria-label={boardNames[study.board] + ' ' + exam.name + ' papers'}>
            {exam.papers.map(({ date, session, type, duration }, i) => (
              <li key={date} aria-current={i === exam.next ? 'step' : undefined}>
                <span>Paper {i + 1}{type && <small>{type}</small>}</span>
                <time dateTime={date}>
                  {shortDate.format(new Date(date))}
                  <small>{session} · {duration}</small>
                </time>
              </li>
            ))}
          </ol>
          <div class="exam-actions">
            <a class="text-button" href={href('exam')}>
              Practise past papers <ArrowRight size={17} aria-hidden="true" />
            </a>
            <a class="text-button" href={href('boundaries')}>
              Grade boundary explorer <ArrowRight size={17} aria-hidden="true" />
            </a>
          </div>
          <div class="exam-source">
            <p>Check your school timetable for your exact start time.{study.board === 'igcse' && ' Standard UK papers only.'}</p>
            <a href={exam.source} target="_blank" rel="noopener noreferrer">
              {study.board === 'aqa' ? 'AQA' : 'Pearson'} timetable (PDF) <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
      ) : (
        <p>We’re waiting for the next confirmed dates for {boardNames[study.board]}. Check your school timetable.{' '}
          <a class="text-button" href={href('boundaries')}>Grade boundary explorer</a></p>
      )}
    </section>
  )
}
