import { useState } from 'preact/hooks'
import { ordinal } from '../../engine/forge/challenge'
import { dailyStats, type Book } from './history'

export function Stats({ book, reset }: { book: Book; reset: () => void }) {
  const [practice, setPractice] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const daily = dailyStats(book)
  const t = practice ? book.practice : daily
  return (
    <div class="ef-stats">
      <div class="ef-switch">
        <button aria-pressed={!practice} onClick={() => setPractice(false)}>Daily</button>
        <button aria-pressed={practice} onClick={() => setPractice(true)}>Practice</button>
      </div>
      <div class="ef-report">
        <div><b>{t.games}</b>Completed</div>
        <div><b>{t.best}</b>Best score</div>
        <div><b>{t.hints}</b>Hints used</div>
        {!practice && <>
          <div><b>{daily.current}</b>Day streak</div>
          <div><b>{daily.longest}</b>Best streak</div>
          <div><b>{daily.dates.filter(date => !book.days[date].misses[2]).length}</b>First-try models</div>
        </>}
      </div>
      <h3>Tries per game</h3>
      <p>Four tries means you got each stage in one.</p>
      {t.distribution.map((n, i) => <div class="ef-bar" key={i}>
        <span>{4 + i}{i === 4 && '+'}</span>
        <div><i style={{ width: 100 * n / Math.max(1, ...t.distribution) + '%' }} /></div>
        <b>{n}</b>
      </div>)}
      {!practice && daily.dates.length > 0 && (
        <details>
          <summary>Daily history</summary>
          {daily.dates.map(date => <p key={date}>
            #{ordinal(date)} · {date} · {book.days[date].score}/100 · {book.days[date].tries} tries
          </p>)}
        </details>
      )}
      <p>Saved on this browser only. Totals include completed games.</p>
      {confirm ? (
        <>
          <p>Clear both modes’ statistics and history? Today’s progress and result will stay on this device.</p>
          <div class="ef-more">
            <button class="ef-quiet" onClick={() => { reset(); setConfirm(false) }}>Confirm reset</button>
            <button class="ef-quiet" onClick={() => setConfirm(false)}>Cancel</button>
          </div>
        </>
      ) : <button class="text-button" onClick={() => setConfirm(true)}>Reset game statistics</button>}
    </div>
  )
}

export function Guide() {
  return (
    <div class="ef-guidebook">
      <p>Turn one story into a balanced equation. Everyone gets the same daily puzzle until midnight UK time.</p>
      <ol>
        <li><b>Clue.</b> Use the clue to guess the hidden number. Several tiles fit. An arrow tells you to go higher or lower, and impossible tiles fade away.</li>
        <li><b>Define.</b> Choose what the letter stands for. You can change x to another letter here.</li>
        <li><b>Forge.</b> Use the numbers and the letter to model the story. Include an equals sign. Show the relationship before simplifying to the answer.</li>
        <li><b>Solve.</b> Enter the value that makes both sides equal. The units are already there. Give exact answers, using a fraction if needed.</li>
      </ol>
      <h3>Typing maths</h3>
      <p>Tap the keypad or type. For example, 2(x + 5) = 24 means twice the whole bracket. Use / for fractions, □² for squares and brackets around a denominator with several terms.</p>
      <h3>Scoring</h3>
      <p>Start at 100. A missed tile or hint costs 5 points. An incorrect maths attempt costs 10. Fixing formatting is free. You can keep trying, with a minimum score of 20.</p>
      <p>Each orange square marks a miss, up to three per stage. Green means you got it. Share your pattern without giving the puzzle away.</p>
    </div>
  )
}
