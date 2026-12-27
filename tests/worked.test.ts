import test from 'node:test'
import assert from 'node:assert/strict'
import { examQuestions, similarQuestions, drawQuestion } from '../src/exam-draw.ts'
import { solutionFor } from '../src/worked.ts'
import { topicExercises } from '../src/topic-exercises.ts'
import { gradeLevel } from '../src/maths-genie.ts'
import { categories, websites, websitesFor } from '../src/websites.ts'
import { resources } from '../src/resources.ts'

const pool = examQuestions()

test('match the two catalogues independently by printed reference, page and stable ID', () => {
  const matches = pool.filter((q) => {
    const found = topicExercises.filter((e) => e.session === q.session && e.tier === q.tier &&
      e.number === q.number && '1MA1/' + e.paper === q.paper.code)
    assert.ok(found.length <= 1)
    assert.equal(solutionFor(q), found[0])
    if (!found.length) return false
    assert.equal(found[0].id, q.id)
    assert.equal(found[0].firstPage, q.paperPage)
    assert.equal(found[0].topic, q.topicCode)
    return true
  })
  assert.equal(pool.length, 636)
  assert.equal(matches.length, 636)
  assert.equal(topicExercises.length - matches.length, 13)
  const q = pool.find((q) => q.id === 'june-2025-3h-22')!
  const original = solutionFor(q)!
  assert.ok('answer' in original)
  for (const change of [
    { id: 'invalid' }, { firstPage: 20 }, { session: 'June 2024' as const },
    { tier: 'Foundation' as const }, { paper: '2H' as const }, { topic: '1.1' }, { number: 21 },
  ]) assert.equal(solutionFor(q, { ...original, ...change }), undefined)
  const [x, y] = original.answer.match(/−?\d+/g)!.map((s) => Number(s.replace('−', '-')))
  assert.equal(3 * x - 2 * y, 52)
  assert.equal(2 * x + 3 * y, 0) // radius perpendicular to tangent direction (2,3)
})

test('similar questions respect exact grades, tiers, unseen IDs and closest difficulty', () => {
  for (const current of pool) {
    const level = gradeLevel(current.grade)
    for (const grade of [0, current.grade]) {
      const state = { grade, current, seen: [current] }
      const eligible = pool.filter((q) => q.id !== current.id && q.tier === current.tier &&
        q.topicCode === current.topicCode && gradeLevel(q.grade) === level &&
        Math.abs(current.grade - q.grade) <= (grade ? 0 : 1))
      const exact = eligible.filter((q) => q.grade === current.grade)
      assert.deepEqual(similarQuestions(pool, level, state), exact.length ? exact : eligible)
      assert.deepEqual(similarQuestions(pool, level, { ...state, seen: [...eligible, current] }), [])
    }
    const next = drawQuestion(pool, level, current.grade, [], () => 0, current)
    assert.notEqual(next.current.id, current.id)
  }
})

test('directory links use reviewed resources and filtering preserves editorial order', () => {
  assert.equal(new Set(websites.map((w) => w.provider)).size, 7)
  assert.deepEqual(websitesFor(''), websites)
  for (const filter of categories) {
    assert.deepEqual(websitesFor(filter), websites.filter((w) => w.categories.includes(filter)))
  }
  for (const w of websites) {
    for (const { url } of [w, ...w.shortcuts ?? []])
      assert.ok(resources.some((entry) => entry.provider === w.provider && entry.url === url && entry.verified))
  }
})
