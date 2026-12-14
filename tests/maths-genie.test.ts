import assert from 'node:assert/strict'
import test from 'node:test'
import { catalog } from '../src/catalog.ts'
import { genieTopics, gradeLevel, grades } from '../src/maths-genie.ts'
import { checkTopics } from '../scripts/check-topics.ts'

test('the Maths Genie list covers every grade and uses exact, unique exam and solutions links', () => {
  assert.deepEqual(grades.map(gradeLevel), [0, 0, 0, 1, 1, 2, 2, 3])
  assert.deepEqual(
    grades.map((grade) => genieTopics.filter((t) => t.grade === grade).length),
    [13, 17, 20, 20, 23, 13, 17, 11],
  )
  const files = new Set<string>()
  const codes = new Set<string>()
  for (const topic of genieTopics) {
    assert.ok(topic.title)
    assert.ok(!codes.has(topic.code))
    codes.add(topic.code)
    if (topic.lesson) {
      assert.equal(topic.code, '5.13')
      assert.equal(topic.lesson, 'https://old.mathsgenie.co.uk/mid-point.php')
      assert.equal(topic.booklets.length, 0)
    } else {
      assert.ok(topic.booklets.length)
    }
    for (const { questions, solutions, name } of topic.booklets) {
      if (topic.booklets.length > 1) assert.ok(name)
      for (const url of [questions, solutions]) {
        assert.match(url, /^https:\/\/old-asset\.mathsgenie\.co\.uk\/[\w/-]+\.pdf$/)
        assert.ok(!url.endsWith('-ws.pdf'))
        assert.ok(!files.has(url))
        files.add(url)
      }
    }
  }
  assert.equal(files.size, 276)
})

test('all diagnostic topics and old drill bookmarks map to available booklets', () => {
  for (const { skills, codes } of Object.values(catalog)) {
    assert.equal(codes.length, skills.length)
    for (const code of codes) assert.ok(genieTopics.find((t) => t.code === code)?.booklets.length, code)
  }
  const proportion = genieTopics.find((t) => t.code === '3.6')!.booklets[0]
  assert.ok(proportion.solutions.endsWith('/29_proportion-ingredientsans.pdf'))
})

test('directory review detects mismatched pairs and missing topics', () => {
  const anchor = (url: string) => `<a href="${url}">Link</a>`
  const html = genieTopics
    .map(
      ({ code, title, booklets, lesson }) =>
        `<tr><td>${code}</td><td>${title}</td><td>${lesson ? anchor('mid-point.php') : booklets.map((b) => anchor(b.questions)).join('')}</td><td>${booklets.map((b) => anchor(b.solutions)).join('')}</td></tr>`,
    )
    .join('')
  assert.equal(checkTopics(html).size, 1)
  assert.throws(() => checkTopics(html.replace('7-surdsans.pdf', '7-surds.pdf')), /7.1 Surds/)
  assert.throws(() => checkTopics(html.slice(html.indexOf('</tr>') + 5)), /missing 1.1/)
})
