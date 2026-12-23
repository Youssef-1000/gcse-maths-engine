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
