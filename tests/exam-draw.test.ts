import test from 'node:test'
import assert from 'node:assert/strict'
import { drawQuestion, examQuestions } from '../src/exam-draw.ts'
import { gradeLevel } from '../src/maths-genie.ts'

const pool = examQuestions()

test('each exam question has a unique reference, topic, grade and matching PDF destinations', () => {
  const ids = new Set()
  for (const q of pool) {
    const id = q.session + ' ' + q.paper.code + ' Q' + q.number
    assert.ok(!ids.has(id), id)
    ids.add(id)
    assert.ok(q.topic, id)
    for (const n of [q.grade, q.number, q.marks, q.paperPage, q.schemePage])
      assert.ok(Number.isInteger(n) && n > 0, id)
    assert.ok(q.grade <= 9 && (q.tier === 'Higher' || q.grade <= 5), id)
    assert.equal(q.questionUrl, q.paper.paper + '#page=' + q.paperPage)
    assert.equal(q.solutionUrl, q.paper.scheme + '#page=' + q.schemePage)
    for (const url of [q.questionUrl, q.solutionUrl])
      assert.equal(new URL(url).origin, 'https://qualifications.pearson.com')
  }
  const sample = pool.find(
    (q) => q.session === 'June 2025' && q.paper.code === '1MA1/1F' && q.number === 19,
  )!
  assert.equal(sample.paperPage, 13)
  assert.equal(sample.schemePage, 14)
})

test('level draws stay in range and exact grade draws exhaust the pool before repeating', () => {
  for (const level of [0, 1, 2, 3] as const) {
    for (const r of [0, 0.5, 0.99999])
      assert.equal(gradeLevel(drawQuestion(pool, level, 0, [], () => r).current.grade), level)
  }
  for (let grade = 1; grade <= 9; grade++) {
    const available = pool.filter((q) => q.grade === grade)
    assert.ok(available.length >= 2)
    let draw = drawQuestion(pool, 0, grade)
    for (let i = 1; i < available.length; i++) draw = drawQuestion(pool, 0, grade, draw.seen)
    assert.deepEqual(new Set(draw.seen), new Set(available))
    const next = drawQuestion(pool, 0, grade, draw.seen)
    assert.equal(next.seen.length, 1)
    assert.notEqual(next.current, draw.current)
    assert.equal(next.current.grade, grade)
  }
})

test('the same November calculator question cannot repeat across the tiers', () => {
  const f = pool.find(q => q.id === 'november-2024-3f-23')!
  const h = pool.find(q => q.id === 'november-2024-3h-7')!
  for (const [previous, alias] of [[f, h], [h, f]]) {
    const other = pool.find(q => q.grade === alias.grade && q !== alias)!
    const choices = [previous, alias, other]
    assert.equal(drawQuestion(choices, 1, alias.grade, [], () => 0, previous).current, other)
    assert.equal(drawQuestion(choices, 1, 0, [previous], () => 0).current, other)
    assert.equal(drawQuestion(choices, 1, 0, [other, previous], () => 0).current, other)
  }
})
