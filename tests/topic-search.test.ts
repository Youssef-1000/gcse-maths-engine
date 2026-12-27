import assert from 'node:assert/strict'
import test from 'node:test'
import { igcseTopics, internationalByCode } from '../src/igcse-topics.ts'
import { genieTopics, grades, orderedGrades } from '../src/maths-genie.ts'
import { searchTopics } from '../src/topic-search.ts'
import { phrases, transformations } from '../src/topic-phrases.ts'
import { boardNames } from '../src/timetables.ts'

test('saved board choices follow the requested order', () => {
  assert.deepEqual(Object.keys(boardNames), ['edexcel', 'aqa', 'igcse'])
})

test('natural descriptions, maths notation and spelling mistakes rank the intended topic first', () => {
  for (const [text, expected] of [
    ['How do I work out how steep a line is?', '5.14'],
    ['finding the original price before a discount', '5.3'],
    ['where the line crosses the y axis', '5.15'],
    ['y = mx + c', '5.15'],
    ['a² + b² = c²', '4.9'],
    ['y=k/x', '5.2'],
    ['πr²', '3.16'],
    ['20% of £60', '3.7'],
    ['what number comes next in the pattern', '4.7'],
    ['how do I solve two equations at once', '5.11'],
    ['multiplying', '1.2'],
    ['ratio sharing', '3.5'],
    ['find x', '3.14'],
    ['adding fractions with different denominators', '3.2'],
    ['how do I split money in a ratio', '3.5'],
    ['mean median mode and range', '2.14'],
    ['missing angles in a triangle', '2.10'],
    ['the one with two overlapping circles', '5.23'],
    ['chance of something happening', '2.12'],
    ['simplifying square roots', '7.1'],
    ['simultanious equations', '5.11'],
    ['pythagorus', '4.9'],
    ['fracitons', '3.2'],
    ['trigonomet', '5.19'],
    ['5.1', '5.1'],
  ]) {
    for (const level of [0, 3] as const) {
      const groups = searchTopics(genieTopics, orderedGrades(level), text)
      assert.equal(groups[0]?.results[0]?.topic.code, expected, text)
    }
  }
})

test('dictionary covers every skill, routes to the right booklets and keeps official titles', () => {
  for (const topics of [genieTopics, igcseTopics]) {
    for (const topic of topics) {
      const skill = internationalByCode.get(topic.code)?.sharedSkill ?? topic.code
      assert.ok(phrases[skill]?.length, topic.title)
      for (const phrase of phrases[skill]) {
        const [best] = searchTopics(topics, grades, phrase)
        assert.equal(best?.results[0].topic.title, topic.title, phrase)
      }
      const [group] = searchTopics(topics, grades, topic.title)
      assert.equal(group.results[0].topic.title, topic.title)
    }
  }
  for (const [name, terms] of Object.entries(transformations)) {
    for (const text of terms) {
      const { topic, booklet } = searchTopics(genieTopics, grades, text)[0].results[0]
      assert.equal(topic.booklets[booklet].name, name, text)
    }
  }
})

test('queries respect the syllabus, grade filters, empty searches and unrelated input', () => {
  const first = (text: string) => searchTopics(igcseTopics, grades, text)[0].results[0]
  assert.equal(first('how steep is a line').topic.grade, 6)
  assert.equal(first('gradient of a curve').topic.title, 'Differentiation')
  assert.equal(first('vector length').topic.title, 'The Magnitude of a Vector')
  assert.equal(first('flip a shape').booklet, 0)
  assert.deepEqual(searchTopics(genieTopics, [1, 2, 3], 'hypotenuse'), [])
  assert.deepEqual(searchTopics(genieTopics, grades, 'calculus'), [])
  const chance = searchTopics(genieTopics, grades, 'chance').flatMap(g => g.results)
  assert.deepEqual(chance.map(r => r.topic.code).sort(), ['2.12', '4.19', '7.17'])
  assert.deepEqual(searchTopics(genieTopics, grades, 'grade 4 angles').map(g => g.grade), [4])
  assert.equal(searchTopics(genieTopics, grades, 'grade 9')[0].grade, 8)
  for (const query of ['???', 'zzzz', 'how do I', '99.9', 'football match', 'constructor']) {
    assert.deepEqual(searchTopics(genieTopics, grades, query), [], query)
  }
  const original = searchTopics(genieTopics, orderedGrades(3), '  ')
  assert.deepEqual(original.map(group => group.grade), orderedGrades(3))
  assert.equal(original.flatMap(g => g.results).length, genieTopics.length)
})

test('3D shape names cover every relevant skill available on the selected syllabus', () => {
  for (const topics of [genieTopics, igcseTopics]) {
    for (const text of ['3D Shapes', '3-d shape', 'Three dimensional shapes', 'solids']) {
      const results = searchTopics(topics, grades, text).flatMap(g => g.results)
      const skills = results.map(({ topic }) => internationalByCode.get(topic.code)?.sharedSkill ?? topic.code)
      const expected = ['4.12', '4.13', '4.14', '5.16', '6.8', '7.15']
      if (topics === genieTopics) expected.push('4.17')
      assert.deepEqual(skills.sort(), expected.sort(), text)
    }
    const filtered = searchTopics(topics, [4], '3D shapes').flatMap(g => g.results)
    assert.ok(filtered.every(r => r.topic.grade === 4))
    assert.ok(filtered.some(r => r.topic.title === 'Cylinders'))
  }
})

test('mixed descriptions keep explicit hints alongside the strongest topic and choose the correct booklet', () => {
  const matches = (text: string) => searchTopics(genieTopics, grades, text).flatMap(g => g.results)
  for (const [text, ...expected] of [
    ['angles and probability', '2.10', '2.12'],
    ['Can I practise a cuboid with ratios in it?', '4.13', '3.5'],
    ['how to find the volume of a prism and a cylinder', '4.13', '4.14'],
    ['simultaneous equations or maybe a gradient', '5.11', '5.14'],
    ['probability with overlapping circles', '5.23', '2.12', '3.16'],
    ['spheres with a graph and some fractions in the diagram', '5.16', '3.2', '3.15'],
    ['triangle and a pie chart', '2.17', '7.11'],
  ]) {
    const codes = matches(text).map(r => r.topic.code)
    for (const skill of expected) assert.ok(codes.includes(skill), text + ' missing ' + skill)
    assert.equal(new Set(codes).size, codes.length)
  }
  assert.equal(matches('3D shapes cylinder')[0].topic.title, 'Cylinders')
  assert.equal(matches('probability with overlapping circles')[0].topic.title, 'Venn Diagrams')
  assert.equal(matches('a circle and a mirror').find(r => r.topic.title === 'Transformations')?.booklet, 1)
  assert.equal(matches('chance of something happening').some(r => r.topic.title === 'Percentage Change'), false)
  assert.deepEqual(matches('random stuff about a shape'), [])
})
