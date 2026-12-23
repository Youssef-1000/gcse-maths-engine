import assert from 'node:assert/strict'
import test from 'node:test'
import { genieTopics } from '../src/maths-genie.ts'
import { prerequisites } from '../src/prerequisites.ts'

test('each topic has a hint and a finite route to a starting skill', () => {
  const topics = new Map(genieTopics.map((topic) => [topic.code, topic]))
  assert.deepEqual(new Set(Object.keys(prerequisites)), new Set(topics.keys()))
  const checked = new Set<string>()
  function check(code: string, path: string[]) {
    if (checked.has(code)) return
    assert.ok(!path.includes(code), [...path, code].join(' → '))
    const [hint, ...links] = prerequisites[code]
    assert.ok(hint.trim(), code)
    assert.equal(links.length, new Set(links).size, code)
    if (code === '1.6') assert.equal(links.length, 0, 'Place Value is a starting skill')
    else assert.ok(links.length === 1 || links.length === 2, code)
    for (const link of links) {
      const skill = topics.get(link)
      assert.ok(skill, code + ' → ' + link)
      assert.ok(skill.grade <= topics.get(code)!.grade, code + ' → ' + link)
      check(link, [...path, code])
    }
    checked.add(code)
  }
  for (const code of topics.keys()) check(code, [])
})
