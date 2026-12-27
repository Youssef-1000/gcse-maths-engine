import assert from 'node:assert/strict'
import test from 'node:test'
import { mark } from '../engine/gauntlet/mark.ts'
import { dailyQuestions } from '../engine/gauntlet/questions.ts'
import {
  challengeNumber, clean, dayKey, duration, elapsed, lives, nextMidnight, pattern, reached,
  record, respond, shareText, start, title, type History, type Run, type Stats,
} from '../src/gauntlet/run.ts'
import {
  historyKey, load, mathsOnly, preferences, prefsKey, restore, save,
} from '../src/gauntlet/storage.ts'

const day = '2026-12-27'
const questions = dailyQuestions(day)
const t0 = Date.parse(day + 'T09:00:00Z')
const fresh = () => start(questions, t0)
const miss = (run: Run, at = t0 + 500) => respond(run, ' 7654321 ', 'wrong', at)
function clear(run: Run, count: number, at = t0 + 60_000): Run {
  for (let i = 0; i < count; i++) {
    const q = questions[run.cleared]
    run = respond(run, q.answer, mark(q, q.answer), at)
  }
  return run
}
const earned = (s: Stats) => s.achievements.filter(a => a[3]).map(a => a[1])

test('invalid input preserves the draft and last life, elimination freezes the score', () => {
  const initial = fresh()
  assert.equal(lives(initial), 3)
  assert.equal(reached(initial), 1)
  assert.equal(elapsed(initial, t0 - 20), 0)
  assert.equal(elapsed(initial, t0 + 20), 20)
  const one = { ...miss(miss(initial)), draft: '1/0' }
  assert.equal(lives(one), 1)
  assert.equal(one.ended, undefined)
  assert.deepEqual(one.misses[0], ['7654321', '7654321'])
  assert.deepEqual(initial, fresh())
  assert.equal(respond(one, one.draft, mark(questions[0], one.draft), t0 + 1000), one)
  assert.equal(respond(one, '  ', 'wrong', t0 + 1500), one)
  const next = clear(one, 1)
  assert.equal(lives(next), 1)
  assert.equal(reached(next), 2)
  assert.equal(next.draft, '')
  assert.equal(clean(next), 0)
  const out = miss(next, t0 + 72_000)
  assert.equal(out.ended, t0 + 72_000)
  assert.equal(lives(out), 0)
  assert.equal(elapsed(out, t0 + 600_000), 72_000)
  assert.equal(clear(out, 1), out)
  assert.equal(miss(out), out)
  assert.equal(title(out), 'Reached Grade 2')
  assert.equal(pattern(out).join(''), '🟧🟥⬛⬛⬛⬛⬛⬛⬛')
  const share = shareText(day, out, 4)
  assert.ok(share.includes('🟧🟥⬛⬛⬛⬛⬛⬛⬛'))
  assert.match(share, /1\/9 completed/)
  assert.match(share, /01:12/)
  assert.match(share, /4-day streak/)
  assert.doesNotMatch(share, /7654321|❤️/)
})

test('winning a daily run on one life cannot be replayed and sharing is spoiler-free', () => {
  const run = clear(miss(clear(miss(fresh()), 2), t0 + 62_000), 7, t0 + 175_000)
  assert.equal(run.cleared, 9)
  assert.equal(reached(run), 9)
  assert.equal(lives(run), 1)
  assert.equal(clean(run), 7)
  assert.equal(pattern(run).join(''), '🟨🟩🟨🟩🟩🟩🟩🟩🟩')
  assert.equal(title(run), 'Grade 9 Champion')
  const reloaded = restore(JSON.stringify({ [day]: run }))[day]
  assert.deepEqual(reloaded, run)
  assert.equal(respond(reloaded, '2', 'correct', t0 + 300_000), reloaded)
  assert.equal(miss(reloaded), reloaded)
  const share = shareText(day, reloaded, 10)
  assert.match(share, /👑 Grade 9 Gauntlet #361/)
  assert.match(share, /9\/9 completed/)
  assert.match(share, /02:55/)
  assert.equal(share.match(/❤️/g)?.length, 1)
  assert.ok(share.endsWith('https://spawnpointmaths.com/gauntlet/'))
  assert.ok(!share.includes('7654321'))
  for (const q of questions) {
    assert.ok(!share.includes(q.prompt))
    assert.ok(!share.includes(q.topic))
  }
  const perfect = clear(fresh(), 9)
  assert.equal(title(perfect), 'PERFECT RUN')
  assert.equal(pattern(perfect).join(''), '🟩'.repeat(9))
  assert.equal(clean(perfect), 9)
})

test('history handles gaps, ongoing games, future dates and accuracy by attempted topic', () => {
  const history: History = {
    '2026-12-26': miss(clear(fresh(), 1), t0 + 61_000),
    '2026-12-22': clear(fresh(), 1),
    '2026-12-21': fresh(),
    '2026-12-20': miss(fresh()),
    '2026-12-28': clear(fresh(), 9),
    '2026-12-25': fresh(),
  }
  const stats = record(history, day)
  assert.deepEqual(stats.dates, ['2026-12-26', '2026-12-25', '2026-12-22', '2026-12-21', '2026-12-20'])
  assert.equal(stats.streak, 2)
  assert.equal(stats.longest, 3)
  assert.equal(stats.total, 2)
  assert.equal(stats.best, 2)
  assert.equal(stats.wins, 0)
  assert.deepEqual(stats.distribution, [3, 2, 0, 0, 0, 0, 0, 0, 0])
  assert.deepEqual(stats.sorted, [
    { topic: questions[0].topic, first: 2, played: 3, rate: 2 / 3 },
    { topic: questions[1].topic, first: 0, played: 1, rate: 0 },
  ])
  assert.deepEqual(earned(stats), ['First Steps'])
  assert.equal(record(history, '2026-12-24').streak, 0)
  assert.equal(record({}, day).streak, 0)
  const continued = record({ ...history, [day]: fresh() }, '2026-12-28')
  assert.equal(continued.streak, 4)
  assert.equal(continued.longest, 4)
  assert.equal(continued.perfect, 1)
})

test('achievements respect exact speed, comeback, streak and win thresholds', () => {
  const slow = clear(fresh(), 9, t0 + 180_000)
  const lateMisses = clear(miss(miss(clear(fresh(), 4), t0 + 61_000), t0 + 62_000), 5, t0 + 179_999)
  const slowStats = record({ [day]: slow }, day)
  assert.deepEqual(earned(slowStats), [
    'First Steps', 'Halfway There', 'Into the Inferno', 'Beyond Earth', 'Gauntlet Champion', 'Flawless',
  ])
  const late = earned(record({ [day]: lateMisses }, day))
  assert.ok(!late.includes('Against All Odds'))
  assert.ok(!late.includes('Flawless'))
  assert.ok(late.includes('Speedrunner'))
  const history: History = {}
  for (let i = 1; i <= 100; i++) {
    const date = new Date(Date.UTC(2028, 0, i)).toISOString().slice(0, 10)
    history[date] = i === 1 ? clear(miss(miss(fresh())), 9) : slow
    if (![1, 6, 7, 29, 30, 99, 100].includes(i)) continue
    const stats = record(history, date)
    const awards = earned(stats)
    assert.equal(stats.streak, i)
    assert.equal(stats.wins, i)
    assert.equal(stats.perfect, i - 1)
    assert.ok(awards.includes('Against All Odds'))
    assert.equal(awards.includes('Dedicated'), i >= 7)
    assert.equal(awards.includes('Unstoppable'), i >= 30)
    assert.equal(awards.includes('Mathematician'), i >= 100)
  }
})

test('the UK game clock counts 23 and 25 hour days and rolls over at London midnight', () => {
  for (const [date, midnight, following] of [
    ['2027-03-27', '2027-03-28T00:00:00Z', '2027-03-28'],
    ['2027-03-28', '2027-03-28T23:00:00Z', '2027-03-29'],
    ['2027-10-30', '2027-10-30T23:00:00Z', '2027-10-31'],
    ['2027-10-31', '2027-11-01T00:00:00Z', '2027-11-01'],
    ['2028-02-29', '2028-03-01T00:00:00Z', '2028-03-01'],
  ]) {
    const boundary = Date.parse(midnight)
    assert.equal(nextMidnight(date), boundary)
    assert.equal(dayKey(boundary - 1), date)
    assert.equal(dayKey(boundary), following)
    assert.equal(challengeNumber(following), 1 + challengeNumber(date))
  }
  assert.equal(duration(nextMidnight('2027-03-28') - nextMidnight('2027-03-27'), true), '23:00:00')
  assert.equal(duration(nextMidnight('2027-10-31') - nextMidnight('2027-10-30'), true), '25:00:00')
  assert.equal(duration(-1), '00:00')
  assert.equal(duration(1001, true), '00:00:01')
  assert.equal(duration(3_599_999), '59:59')
  assert.equal(duration(3_600_000), '01:00:00')
})

test('corrupt data is rejected per run and leaves valid dates available', () => {
  for (const raw of [null, '', 'not json', 'null', '[]', '{"broken"']) assert.deepEqual(restore(raw), {})
  const draft = { ...fresh(), draft: '(x+1)²' }
  const failed = miss(miss(miss(fresh())))
  const history = { [day]: draft, '2026-12-26': failed, '2026-12-25': clear(fresh(), 9) }
  assert.deepEqual(restore(JSON.stringify(history)), history)
  for (const invalid of [
    null, {}, { ...draft, started: 'yesterday' }, { ...draft, cleared: -1 }, { ...draft, cleared: 10 },
    { ...draft, draft: '1'.repeat(81) }, { ...draft, ended: t0 }, { ...draft, topics: ['one'] },
    { ...draft, misses: [] }, { ...draft, misses: [null, ...draft.misses.slice(1)] },
    { ...draft, misses: [[], ['1'], ...draft.misses.slice(2)] }, { ...draft, cleared: 9 },
    { ...failed, ended: t0 - 1 }, { ...failed, ended: undefined },
    { ...failed, cleared: 1 }, { ...failed, misses: [['1', '2', '3', '4'], ...draft.misses.slice(1)] },
    ...[7, 9].map(cleared => ({ ...failed, cleared, misses: [['1'], ['2'], ['3'], ...draft.misses.slice(3)] })),
  ]) {
    assert.deepEqual(restore(JSON.stringify({ ...history, '2026-12-24': invalid })), history)
  }
  for (const key of ['2026-02-29', '2026-04-31', '2026-13-01', '2026-1-01', 'today', '__proto__'])
    assert.deepEqual(restore(JSON.stringify({ ...history, [key]: draft })), history)
})

test('storage failures retain drafts and results in memory and preferences have safe defaults', t => {
  const storage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const media = Object.getOwnPropertyDescriptor(globalThis, 'matchMedia')
  t.after(() => {
    if (storage) Object.defineProperty(globalThis, 'localStorage', storage)
    else Reflect.deleteProperty(globalThis, 'localStorage')
    if (media) Object.defineProperty(globalThis, 'matchMedia', media)
    else Reflect.deleteProperty(globalThis, 'matchMedia')
  })
  Object.defineProperty(globalThis, 'matchMedia', { configurable: true, value: () => ({ matches: true }) })
  const values = new Map<string, string>()
  let denied = true, full = true
  const local = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem(key: string, value: string) {
      if (full) throw new Error('Storage quota reached')
      values.set(key, value)
    },
  }
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() { if (denied) throw new Error('Storage disabled'); return local },
  })
  assert.equal(load().temporary, true)
  assert.deepEqual(preferences(), { sound: true, motion: false, timer: true, keys: true })
  const draft = { ...fresh(), draft: '−3/4' }
  const first = save({}, day, draft)
  assert.equal(first.temporary, true)
  assert.deepEqual(load().history, { [day]: draft })
  assert.ok(mathsOnly('−(2x + 3)²'))
  assert.ok(!mathsOnly('pasted private message'))
  assert.ok(!mathsOnly('1'.repeat(81)))
  denied = false
  const done = clear(draft, 9)
  assert.equal(save(first.history, day, done).temporary, true)
  assert.deepEqual(load().history, { [day]: done })
  full = false
  assert.equal(save(first.history, day, done).temporary, false)
  assert.deepEqual(restore(values.get(historyKey)!), { [day]: done })
  assert.deepEqual(load().history[day], done)
  values.set(prefsKey, JSON.stringify({ sound: false, motion: 1, timer: 'yes', keys: false }))
  assert.deepEqual(preferences(), { sound: false, motion: false, timer: true, keys: false })
  values.set(prefsKey, '{')
  assert.equal(preferences().sound, true)
})
