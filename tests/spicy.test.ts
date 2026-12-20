import test from 'node:test'
import assert from 'node:assert/strict'
import { checkSpicy } from '../scripts/check-spicy.ts'
import { spicyQuestions } from '../src/spicy-questions.ts'

test('numbered 1st Class Maths links are unique and paired in directory order', () => {
  const urls = new Set<string>()
  const directory = spicyQuestions
    .map(({ number, question, solution }, index) => {
      assert.equal(number, index + 1)
      assert.match(question, /^https:\/\/www\.1stclassmaths\.com\/_files\/ugd\/\w+\.pdf$/)
      assert.match(solution, /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/)
      urls.add(question)
      urls.add(solution)
      return '<span>' + number + '</span><a href="' + question + '"></a><a href="' + solution + '"></a>'
    })
    .join('')
  assert.equal(urls.size, spicyQuestions.length * 2)
  checkSpicy(directory)
  assert.throws(() => checkSpicy(directory.replace('>1<', '>2<')))
  assert.throws(() =>
    checkSpicy(directory.replace(spicyQuestions[0].solution, spicyQuestions[1].solution)),
  )
  checkSpicy(directory + directory)
  assert.throws(() => checkSpicy(directory + '<a href="' + spicyQuestions[0].question + '"></a>'))
})
