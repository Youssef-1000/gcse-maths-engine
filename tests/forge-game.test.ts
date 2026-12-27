import test from 'node:test'
import assert from 'node:assert/strict'
import { families } from '../engine/forge/families.ts'
import { daily, mystery, ordinal, options, practice, remaining, rotation } from '../engine/forge/challenge.ts'
import { ukDate } from '../src/timetables.ts'
import { add, dailyStats, freshRun, newBook, restore, result, score, summary, tries } from '../src/forge/history.ts'

test('the daily calendar interleaves difficulties, is stable and has no adjacent repeats', () => {
  assert.deepEqual(new Set(rotation), new Set(families.map(f => f.id)))
  let last = ''
  for (let i = 0; i < 3653; i++) {
    const date = new Date(Date.UTC(2025, 0, i + 1)).toISOString().slice(0, 10)
    const game = daily(date)
    assert.equal(ordinal(date), i + 1)
    assert.deepEqual(game, daily(date))
    assert.notEqual(game.puzzle.family, last)
    assert.equal(game.puzzle.difficulty, ['Core', 'Stretch', 'Starter'][i % 3])
    last = game.puzzle.family
    assert.equal(new Set(options(game)).size, 3)
    const m = mystery(game)
    assert.equal(m.tiles.length, 8)
    assert.equal(new Set(m.tiles).size, 8)
    assert.ok(m.possible.length >= 3 && m.possible.length <= 5 && m.possible.includes(m.number))
    assert.equal(Number(game.puzzle.story.slice(m.start, m.start + m.length)), m.number)
    for (const n of m.tiles) {
      if (n === m.number) continue
      const available = remaining(m, [n])
      assert.ok(available.includes(m.number))
      assert.ok(available.every(x => m.possible.includes(x) && (n < m.number ? x > n : x < n)))
    }
  }
})

test('practice changes the numbers in targeted puzzles and changes family in mixed play', () => {
  for (const f of families) {
    for (let seed = 0; seed < 100; seed++) {
      const first = practice(f.difficulty, f.id, undefined, seed)
      const second = practice(f.difficulty, f.id, first, seed)
      assert.notEqual(first.puzzle.story, second.puzzle.story)
      assert.equal(second.puzzle.family, f.id)
      assert.notEqual(practice(f.difficulty, '', first, seed).puzzle.family, f.id)
    }
  }
  assert.throws(() => practice('Starter', 'path', undefined, 0))
})

test('UK date rolls over at London midnight on clock-change days', () => {
  for (const [instant, date] of [
    ['2027-03-28T22:59:59Z', '2027-03-28'],
    ['2027-03-28T23:00:00Z', '2027-03-29'],
    ['2027-10-31T23:59:59Z', '2027-10-31'],
    ['2027-11-01T00:00:00Z', '2027-11-01'],
  ]) assert.equal(ukDate(new Date(instant)), date)
})

test('the score distinguishes guessing from maths, and the share contains no inputs, answers or context', () => {
  const run = { ...freshRun(), stage: 4, misses: [1, 0, 2, 0], hints: 1, lines: ['3x=27', ''], values: ['9', ''] }
  assert.equal(tries(run), 7)
  assert.equal(score(run), 70)
  assert.equal(summary(run, '2026-12-27'), [
    'Equation Forge · Daily #1 · 70/100', '🟧🟩  🟩  🟧🟧🟩  🟩',
    '7 tries · 1 hint', 'https://spawnpointmaths.com/equation-forge/',
  ].join('\n'))
  run.misses[2] = 100
  assert.equal(score(run), 20)
  assert.ok(summary(run, '2026-12-27').length < 150)
})

test('past results, drafts, streaks and practice totals remain separate', () => {
  const book = newBook('2026-12-27')
  const complete = result({ ...freshRun(), stage: 4 })
  book.practice = add(book.practice, { ...complete, tries: 10 })
  for (const day of [19, 20, 21, 25, 26]) book.days['2026-12-' + day] = complete
  book.today = { ...freshRun(), stage: 2, lines: ['3x=', ''] }
  const raw = JSON.stringify(book)
  assert.deepEqual(restore(raw, book.date), book)
  assert.equal(dailyStats(book).longest, 3)
  assert.equal(dailyStats(book).current, 2)
  assert.deepEqual(dailyStats(book).distribution, [5, 0, 0, 0, 0])
  const tomorrow = restore(raw, '2026-12-28')
  assert.equal(dailyStats(tomorrow).current, 0)
  assert.deepEqual(tomorrow.today, freshRun())
  assert.equal(tomorrow.practice.distribution[4], 1)
  assert.equal(restore(raw, '2026-12-21').today.stage, 4)
  for (const bad of [null, '{}', 'bad', raw.replace('"stage":2', '"stage":44'), raw.replace('3x=', 'x'.repeat(121))])
    assert.deepEqual(restore(bad, book.date), newBook(book.date))
})
