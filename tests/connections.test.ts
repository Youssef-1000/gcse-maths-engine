import assert from 'node:assert/strict'
import test from 'node:test'
import { modes, partitions, puzzle, sets } from '../engine/connections/puzzles.ts'
import { newRun, submit, progress, stats, restore, resultText } from '../engine/connections/play.ts'
import { challengeNumber, launch } from '../engine/game-day.ts'

const date = (i: number) => new Date(Date.UTC(2026, 11, 27 + i)).toISOString().slice(0, 10)
function close(x: number, y: number, label: string) {
  assert.ok(Math.abs(x - y) < 1e-7, label + ' gives ' + x + ' rather than ' + y)
}

// An independent interpreter for the displayed notation. It never sees
// generator parameters. In particular, trig uses radians and powers are
// checked numerically by substituting more than one positive value.
function value(raw: string, x = 1, y = 1): number {
  const s = raw.replaceAll('−', '-').replaceAll(' ', '')
  if (s.endsWith('%off')) return 1 - value(s.slice(0, -3))
  if (s.endsWith('%')) return Number(s.slice(0, -1)) / 100
  const enclosed = s.match(/^(\d*)\(([^()]+)\)$/)
  if (enclosed) return Number(enclosed[1] || 1) * value(enclosed[2], x, y)
  for (const op of ['+', '-', '÷', '×', '/']) {
    const i = s.lastIndexOf(op)
    if (i <= 0) continue
    const a = value(s.slice(0, i), x, y),
      b = value(s.slice(i + 1), x, y)
    return op === '+' ? a + b : op === '-' ? a - b : op === '×' ? a * b : a / b
  }
  if (s.startsWith('-')) return -value(s.slice(1), x, y)
  if (/^\d+(\.\d+)?$/.test(s)) return Number(s)
  if (s === 'x' || s === 'y') return s === 'x' ? x : y
  const power = s.match(/^(.+?)(⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/)
  if (power)
    return (
      value(power[1], x, y) **
      Number([...power[2]].map((t) => (t === '⁻' ? '-' : '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(t))).join(''))
    )
  const root = s.match(/^(\d*)([√∛])(.+)$/)
  if (root) return Number(root[1] || 1) * (root[2] === '√' ? Math.sqrt : Math.cbrt)(value(root[3], x, y))
  const trig = s.match(/^(\d*)(sin|cos|tan)(\d+)°$/)
  if (trig)
    return (
      Number(trig[1] || 1) * Math[trig[2] as 'sin' | 'cos' | 'tan']((Number(trig[3]) * Math.PI) / 180)
    )
  if (/^\d+[xy]$/.test(s)) return Number(s.slice(0, -1)) * (s.endsWith('x') ? x : y)
  throw Error('Unhandled tile ' + s)
}
function difference(s: string, x: number, y = 0) {
  const [a, b] = s.split('=')
  return value(a, x, y) - value(b, x, y)
}
function measurement(s: string) {
  const [, n, unit, power] = s.match(/^([\d./]+)\s*(m|mm|cm|dm|km|h|hr|min|s|L)(²|³)?$/)!
  const scale: Record<string, number> = {
    m: 1,
    mm: 0.001,
    cm: 0.01,
    dm: 0.1,
    km: 1000,
    h: 3600,
    hr: 3600,
    min: 60,
    s: 1,
    L: 0.001,
  }
  return value(n) * scale[unit] ** (power === '³' ? 3 : power === '²' ? 2 : 1)
}
function verify(name: string, t: string, i: number) {
  const label = name + ' → ' + t
  if (name === 'Perfect squares')
    return close(Math.sqrt(value(t)), Math.round(Math.sqrt(value(t))), label)
  if (name === 'Prime numbers') {
    const n = Math.round(value(t))
    close(value(t), n, label)
    assert.ok(n > 1)
    for (let d = 2; d < n; d++) assert.notEqual(n % d, 0, label)
    return
  }
  if (name.startsWith('Equivalent to ') || name.startsWith('Equal to '))
    return close(value(t), value(name.split(' ').at(-1)!), label)
  if (name.endsWith('of the original')) return close(value(t), value(name.split(' ')[0]), label)
  if (name.startsWith('x = ')) return close(difference(t, Number(name.slice(4))), 0, label)
  if (name.startsWith('Factor')) return close(value(t, Number(name.match(/\d+/)![0])), 0, label)
  if (t.startsWith('(') && t.includes(',')) {
    const [x, y] = t
      .slice(1, -1)
      .split(',')
      .map((n) => value(n))
    if (name.startsWith('xy')) return close(x * y, Number(name.slice(5)), label)
    return close(difference(name, x, y), 0, label)
  }
  if (name.startsWith('Gradient')) {
    const z = difference(t, 0, 0)
    return close(-(difference(t, 1, 0) - z) / (difference(t, 0, 1) - z), value(name.slice(9)), label)
  }
  if (name.startsWith('Simplifies')) {
    for (const x of [1.25, 2]) close(value(t, x), value(name.split(' ').at(-1)!, x), label)
    return
  }
  if (/^\d/.test(name)) return close(measurement(t), measurement(name), label)
  if (t.includes('°')) {
    const [a, b] = t.match(/\d+/g)!.map(Number),
      c = 180 - a - b
    assert.ok(c > 0)
    return assert.equal(new Set([a, b, c]).size < 3 ? 3 : c === 90 ? 0 : c > 90 ? 1 : 2, i, label)
  }
  if (t.includes(',')) {
    const [a, b, c, d] = t.split(',').map((n) => value(n))
    const checks = [
      b - a === c - b && c - b === d - c,
      b * b === a * c && c * c === b * d,
      a + b === c && b + c === d,
      c - 2 * b + a === d - 2 * c + b && c - 2 * b + a !== 0,
    ]
    assert.ok(checks[i], label)
    return
  }
  assert.ok(t.startsWith('x²'), label)
  const c = value(t, 0),
    b = value(t, 1) - 1 - c
  const min = value(t, -b / 2)
  assert.equal(min === 0 ? 0 : min > 0 ? 3 : c < 0 ? 2 : b < 0 ? 1 : -1, i, label)
}

test('ten years of both levels have complete, verified mathematical partitions', () => {
  const families = new Set<string>()
  for (const mode of modes) {
    let last = ''
    const boards = new Set<string>()
    for (let i = 0; i < 3653; i++) {
      const board = puzzle(date(i), mode)
      const { groups, order, clue, decoys } = board
      assert.equal(challengeNumber(date(i)), i + 1)
      assert.deepEqual(puzzle(date(i), mode), board)
      assert.notEqual(last, clue)
      last = clue
      families.add(clue)
      const tiles = groups.flatMap((g) => g.tiles)
      assert.equal(new Set(tiles).size, 16)
      const signature = JSON.stringify(tiles.sort())
      assert.ok(!boards.has(signature), mode + ' repeated a past board on ' + date(i))
      boards.add(signature)
      assert.deepEqual(
        order.slice().sort((a, b) => a - b),
        sets.flat(),
      )
      assert.ok(decoys.length)
      assert.equal(partitions([...sets, ...decoys]), 1)
      groups.forEach((g, index) => {
        assert.equal(g.tiles.length, 4)
        g.tiles.forEach((t) => verify(g.name, t, index))
      })
    }
  }
  assert.ok(families.size >= 15)
  assert.equal(partitions([...sets, [0, 1, 4, 5], [2, 3, 6, 7]]), 2)
})
test('mistakes, duplicate guesses, saved results, sharing and daily streaks', () => {
  let run = newRun(sets.flat(), 1)
  const answer = (selected: number[]) => submit({ ...run, selected }, 5000)
  assert.match(answer([0, 1, 2, 4]).message, /One away/)
  run = answer([0, 1, 2, 4]).run
  assert.equal(progress(answer([4, 0, 2, 1]).run).lives, 3)
  assert.equal(progress(answer([0, 0, 0, 0]).run).lives, 3)
  for (const g of sets) run = answer(g).run
  assert.deepEqual(progress(run), { lives: 3, solved: [0, 1, 2, 3] })
  assert.deepEqual(restore(JSON.parse(JSON.stringify(run)), sets.flat()), run)
  assert.equal(restore({ ...run, guesses: [[12, 12, 14, 15]] }, sets.flat()), undefined)
  assert.ok(resultText(run, 'Higher', launch, 2, '00:05').includes('🟨🟨🟨🟩'))
  assert.equal(
    stats({ [date(0)]: { won: true, errors: 1 }, [date(1)]: { won: true, errors: 0 } }, date(2)).streak,
    2,
  )
  assert.equal(stats({ [date(0)]: { won: true, errors: 0 } }, date(2)).streak, 0)
  run = newRun(sets.flat(), 100)
  for (let i = 0; i < 4; i++) run = answer([i, i + 4, i + 8, i + 12]).run
  assert.equal(progress(run).lives, 0)
  assert.equal(run.ended, 5000)
  assert.deepEqual(answer(sets[1]).run.guesses, run.guesses)
})
