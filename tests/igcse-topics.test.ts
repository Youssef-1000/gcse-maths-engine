import { topicHint } from '../src/topic-hint.ts'
import assert from 'node:assert/strict'
import test from 'node:test'
import { igcseTopics, internationalByCode, internationalFor } from '../src/igcse-topics.ts'
import { genieTopics, grades } from '../src/maths-genie.ts'
import { byPath, topicHref } from '../src/routes.ts'

test('iGCSE directory matches the reviewed grades and links each booklet to its own solutions', () => {
  assert.deepEqual(grades.map(g => igcseTopics.filter(t => t.grade === g).length),
    [12, 16, 18, 18, 13, 17, 15, 10])
  assert.equal(internationalByCode.size, 119)
  const urls = new Set<string>()
  for (const topic of igcseTopics) {
    const path = topicHref(topic.code).slice(2)
    assert.match(path, /^topics\/igcse\//)
    assert.equal(byPath.get(path)?.key, 'topic/' + topic.code)
    const { questions, solutions } = topic.booklets[0]
    assert.ok(questions.startsWith('https://mathsgenie.co.uk/igcse/maths/edexcel/grade-' + topic.grade + '-'))
    assert.ok(questions.endsWith('/booklet'))
    assert.equal(solutions, questions.replace(/booklet$/, 'solutions'))
    urls.add(questions)
    urls.add(solutions)
    if (topic.sharedSkill) assert.ok(genieTopics.some(t => t.code === topic.sharedSkill))
  }
  assert.equal(urls.size, 238)
  assert.equal(internationalFor('5.14')?.grade, 6)
  assert.equal(internationalFor('6.7')?.grade, 6)
})

test('every iGCSE prerequisite and suggested next step stays within Maths A', () => {
  for (const topic of igcseTopics) {
    const [hint, ...links] = topicHint(topic.code)
    assert.ok(hint)
    assert.equal(new Set([topic.code, ...links, ...topic.onward]).size, 3 + links.length, topic.code)
    for (const code of links) assert.ok(internationalByCode.has(code), code)
    let grade = topic.grade
    for (const code of topic.onward) {
      const next = internationalByCode.get(code)
      assert.ok(next && next.grade >= grade, code)
      grade = next.grade
    }
  }
})
