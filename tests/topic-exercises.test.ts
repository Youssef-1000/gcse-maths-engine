import assert from 'node:assert/strict'
import test from 'node:test'
import { examQuestions } from '../src/exam-draw.ts'
import { topicExercises } from '../src/topic-exercises.ts'
import { genieTopics } from '../src/maths-genie.ts'
import { questionTopics } from '../src/question-topics.ts'

test('each practice link targets one real Edexcel reference tagged for that topic', () => {
  const topics = new Set<string>()
  const ids = new Set<string>()
  for (const q of topicExercises) {
    const paper = questionTopics[q.session][q.tier][Number(q.paper[0]) - 1]
    assert.ok(paper.split(' ')[q.number - 1].split(',').includes(q.topic), q.id)
    assert.ok(!ids.has(q.id), q.id)
    assert.match(q.id, /^(june|november)-20\d\d-[123][fh]-[1-9]\d?$/)
    ids.add(q.id)
    topics.add(q.topic)
    for (const text of [q.prompt, ...q.steps, q.answer]) assert.ok(text.trim(), q.id)
  }
  assert.deepEqual(topics, new Set(genieTopics.map((t) => t.code)))
})

test('check practice answers against independent calculations across levels', () => {
  function answer(id: string) {
    return topicExercises.find((q) => q.id === id)!.answer
  }
  assert.equal(answer('november-2024-1f-5'), String(500 + 145))
  assert.equal(answer('june-2025-1f-15'), ((135 * 48) / 100).toString())
  assert.equal(
    answer('november-2023-2f-24'),
    '£' +
      (4500 * 1.034 ** 2).toLocaleString('en-GB', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
  )
  assert.equal(answer('june-2024-2f-20'), Math.sqrt(19 ** 2 - 10 ** 2).toPrecision(3) + ' cm')
  assert.equal(answer('november-2023-3h-12'), ((360 * 82.6) / (Math.PI * 6.2 ** 2)).toPrecision(3) + '°')
  assert.equal(answer('june-2024-3h-13'), String((30 * 29) / 2))
  const n = Number.parseInt(answer('november-2024-2h-22'))
  const other = (3 * n) / 2
  assert.equal((n * (n - 1) + other * (other - 1)) / ((n + other) * (n + other - 1)), 41 / 80)
})

test('optional Pearson source pages agree with the existing paper index', () => {
  const references = examQuestions()
  for (const q of topicExercises) {
    if (q.soloPage === null) continue
    assert.ok(Number.isInteger(q.soloPage) && q.soloPage > 1)
    const questions = references.filter(
      (r) => r.session === q.session && r.paper.code === '1MA1/' + q.paper,
    )
    for (const r of questions) {
      if (r.number === q.number) assert.equal(r.paperPage, q.soloPage, q.id)
      else assert.notEqual(r.paperPage, q.soloPage, q.id)
    }
  }
})
