import test from 'node:test'
import assert from 'node:assert/strict'
import { formats, resultFor, seriesFor, thresholds, typical } from '../src/boundaries.ts'
import { examQuestions } from '../src/exam-draw.ts'

test('every published row awards the grade at its minimum and the lower grade one mark below', () => {
  for (const board of ['edexcel', 'aqa', 'igcse'] as const) {
    const { maximum, count } = formats[board]
    for (const regional of board === 'igcse' ? [true, false] : [false]) {
      const series = seriesFor(board, regional)
      assert.equal(new Set(series.map(s => s.name)).size, series.length)
      assert.ok(series.length >= 5)
      for (const [i, s] of series.entries()) {
        assert.ok(!i || Date.parse(series[i - 1].name) > Date.parse(s.name))
        const url = new URL(s.source)
        assert.equal(url.origin, board === 'aqa' ? 'https://www.aqa.org.uk' : 'https://qualifications.pearson.com')
        assert.ok(url.pathname.endsWith('.pdf'))
        for (const tier of ['Foundation', 'Higher'] as const) {
          const limits = thresholds(s.rows, tier)
          const score = (n: number) => resultFor(board, limits,
            Array.from({ length: count }, (_, j) => String(Math.min(maximum, Math.max(0, n - maximum * j)))))
          assert.equal(score(0)?.grade, 'U')
          assert.equal(score(count * maximum)?.next, undefined)
          assert.equal(score(count * maximum)?.grade, tier === 'Higher' ? 9 : 5)
          for (const [j, { grade, marks }] of limits.entries()) {
            assert.ok(marks > 0 && marks <= maximum * count && Number.isInteger(marks))
            assert.equal(score(marks)?.grade, grade)
            assert.equal(score(marks - 1)?.grade, limits[j + 1]?.grade ?? 'U')
            assert.deepEqual(score(marks - 1)?.next, { grade, gap: 1 })
          }
        }
      }
    }
  }
})

test('examples from the official PDFs and invalid marks', () => {
  const june = (board: keyof typeof formats, regional = false) =>
    seriesFor(board, regional).find(s => s.name === 'June 2026')!.rows
  const higher = thresholds(june('edexcel'), 'Higher')
  assert.deepEqual(resultFor('edexcel', higher, ['50', '53', '42']),
    { grade: 6, total: 145, next: { grade: 7, gap: 1 } })
  for (const bad of ['', ' ', '81', '-1', '10.3', '1e1', 'NaN']) {
    assert.equal(resultFor('edexcel', higher, ['10', bad, '0']), undefined)
  }
  assert.equal(resultFor('edexcel', higher, ['80', '80']), undefined)
  assert.equal(resultFor('aqa', thresholds(june('aqa'), 'Foundation'), ['50','50','54'])?.grade, 4)
  assert.equal(resultFor('igcse', thresholds(june('igcse'), 'Higher'), ['80','85'])?.grade, 9)
  assert.equal(resultFor('igcse', thresholds(june('igcse', true), 'Higher'), ['80','85'])?.grade, 8)
  assert.deepEqual(typical([12, 16, 9, 13]), { low: 9, median: 12.5, high: 16 })
  assert.deepEqual(typical([82, 78, 80]), { low: 78, median: 80, high: 82 })
})

test('each shareable exam question has a unique stable identifier', () => {
  const questions = examQuestions()
  assert.equal(new Set(questions.map(q => q.id)).size, questions.length)
})
