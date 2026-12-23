import test from 'node:test'
import assert from 'node:assert/strict'
import { checkSpicy, ratingIcons } from '../scripts/check-spicy.ts'
import { genieTopics } from '../src/maths-genie.ts'
import { challengesFor, spicyTopics } from '../src/spicy-topics.ts'
import { spicyQuestions } from '../src/spicy-questions.ts'

test('numbered 1st Class Maths links are unique and paired in directory order', () => {
  const urls = new Set<string>()
  const directory = spicyQuestions
    .map(({ number, question, solution, chillies }, index) => {
      assert.equal(number, index + 1)
      assert.match(question, /^https:\/\/www\.1stclassmaths\.com\/_files\/ugd\/\w+\.pdf$/)
      assert.match(solution, /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/)
      urls.add(question)
      urls.add(solution)
      assert.ok(chillies >= 1 && chillies <= 5)
      return (
        '<img src="' +
        ratingIcons[chillies - 1] +
        '"><span>' +
        number +
        '</span><a href="' +
        question +
        '"></a><a href="' +
        solution +
        '"></a>'
      )
    })
    .join('')
  assert.equal(urls.size, spicyQuestions.length * 2)
  checkSpicy(directory)
  assert.throws(() => checkSpicy(directory.replace(ratingIcons[1], ratingIcons[0])), /rating for 1/)
  assert.throws(() => checkSpicy(directory.replace('>1<', '>2<')))
  assert.throws(() =>
    checkSpicy(directory.replace(spicyQuestions[0].solution, spicyQuestions[1].solution)),
  )
  checkSpicy(directory + directory)
  assert.throws(() => checkSpicy(directory + '<a href="' + spicyQuestions[0].question + '"></a>'))
})

test('topic challenges keep the provider numbers, ratings and solution pairs', () => {
  const codes = new Set(genieTopics.map((topic) => topic.code))
  assert.deepEqual(
    Object.keys(spicyTopics).map(Number),
    spicyQuestions.map((q) => q.number),
  )
  for (const [number, topics] of Object.entries(spicyTopics)) {
    assert.ok(topics.length > 0, number)
    assert.equal(new Set(topics).size, topics.length)
    for (const code of topics) assert.ok(codes.has(code), code)
  }
  for (const code of codes) {
    const matches = challengesFor(code)
    assert.deepEqual(
      matches,
      spicyQuestions
        .filter((q) => spicyTopics[q.number]?.includes(code))
        .sort((a, b) => a.chillies - b.chillies),
    )
  }
  assert.ok(challengesFor('4.18').some((q) => q.number === 9))
  assert.deepEqual(challengesFor('1.6'), [])
  assert.equal(spicyQuestions[0].number, 1)
})
