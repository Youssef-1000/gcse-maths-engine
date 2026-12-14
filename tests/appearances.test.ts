import test from 'node:test'
import assert from 'node:assert/strict'
import { appearances, reviewedYears, seriesTags } from '../src/appearances.ts'
import { genieTopics } from '../src/maths-genie.ts'
import { examPapers } from '../src/exam-papers.ts'

const topic = (code: string) => genieTopics.find((t) => t.code === code)!

test('every tagged paper is a published Pearson paper for the same tier and year', () => {
  assert.deepEqual(reviewedYears, ['2025', '2024', '2023'])
  for (const year of reviewedYears) {
    for (const tier of ['Foundation', 'Higher'] as const) {
      const papers = examPapers('Pearson Edexcel', year, tier)
      assert.equal(papers.length, 3)
      assert.equal(seriesTags[year][tier].length, 3)
      seriesTags[year][tier].forEach((row, i) => {
        assert.equal(papers[i].code, '1MA1/' + (i + 1) + tier[0])
        assert.equal(new URL(papers[i].paper).hostname, 'qualifications.pearson.com')
        const codes = row.split(' ')
        assert.equal(new Set(codes).size, codes.length)
        for (const code of codes) {
          const entry = topic(code)
          assert.ok(entry, code)
          assert.ok(tier === 'Foundation' ? entry.grade <= 5 : entry.grade >= 4)
        }
      })
    }
  }
})

test('the same topic on several papers counts once per series', () => {
  const result = appearances(topic('4.3'), 1)
  assert.equal(result.tier, 'Foundation')
  assert.equal(result.percentage, 100)
  assert.deepEqual(result.matches, [
    { year: '2025', papers: [1, 2] },
    { year: '2024', papers: [2, 3] },
    { year: '2023', papers: [2, 3] },
  ])
  assert.equal(appearances(topic('7.1'), 3).percentage, 100)
  assert.equal(appearances(topic('7.10'), 2).percentage, 33)
  assert.equal(appearances(topic('6.13'), 2).percentage, 0)
})

test('only crossover grades change tier and reviewed zeroes are explicit', () => {
  for (const level of [0, 1, 2, 3] as const) {
    const zeroes = []
    for (const item of genieTopics) {
      const result = appearances(item, level)
      const foundation = item.grade <= 3 || (item.grade <= 5 && level < 2)
      assert.equal(result.tier, foundation ? 'Foundation' : 'Higher')
      if (!result.matches.length) zeroes.push(item.code)
    }
    assert.deepEqual(
      zeroes,
      level < 2
        ? ['5.8', '5.16', '5.17', '6.13', '7.4']
        : ['4.16', '4.18', '5.13', '5.20', '6.13', '7.4'],
    )
  }
})
