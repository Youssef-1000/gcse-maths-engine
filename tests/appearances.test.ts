import test from 'node:test'
import assert from 'node:assert/strict'
import {
  appearances,
  reviewedBoards,
  reviewedYears,
  seriesTags,
  seriesTiers,
} from '../src/appearances.ts'
import { genieTopics, orderedGrades } from '../src/maths-genie.ts'
import { examPapers } from '../src/exam-papers.ts'

const topic = (code: string) => genieTopics.find((t) => t.code === code)!

test('all 36 reviews match unique papers and use valid topic codes', () => {
  const urls = new Set<string>()
  for (const board of reviewedBoards) {
    for (const year of reviewedYears) {
      for (const tier of ['Foundation', 'Higher'] as const) {
        const papers = examPapers(board, year, tier)
        const tags = seriesTags[board][year][tier]
        assert.equal(papers.length, 3)
        assert.equal(tags.length, 3)
        tags.forEach((row, i) => {
          const paper = papers[i]
          const number = i + (board === 'OCR' && tier === 'Higher' ? 4 : 1)
          assert.equal(paper.code, board === 'OCR' ? 'J560/0' + number : '1MA1/' + number + tier[0])
          assert.equal(
            new URL(paper.paper).hostname,
            board === 'OCR' ? 'www.ocr.org.uk' : 'qualifications.pearson.com',
          )
          urls.add(paper.paper)
          const codes = row.split(' ')
          assert.equal(new Set(codes).size, codes.length)
          for (const code of codes) assert.ok(topic(code), code)
        })
      }
    }
  }
  assert.equal(urls.size, 36)
})

test('the same topic on several papers counts once per board, tier and year', () => {
  const result = appearances(topic('4.3'), 'Foundation')
  assert.equal(result.total, 6)
  assert.equal(result.percentage, 100)
  assert.deepEqual(result.matches[0], { board: 'Pearson Edexcel', year: '2025', indices: [0, 1] })
  assert.deepEqual(result.matches[1], { board: 'OCR', year: '2025', indices: [0] })
  assert.equal(appearances(topic('7.10'), 'Higher').percentage, 17)
  assert.equal(appearances(topic('7.10'), 'Higher', 'Pearson Edexcel').percentage, 33)
  assert.equal(appearances(topic('7.10'), 'Higher', 'OCR').percentage, 0)
  for (const entry of genieTopics) {
    for (const tier of ['Foundation', 'Higher'] as const) {
      const both = appearances(entry, tier)
      const counts = reviewedBoards.map((board) => appearances(entry, tier, board))
      assert.ok(counts.every((r) => r.total === 3))
      assert.equal(both.matches.length, counts[0].matches.length + counts[1].matches.length)
    }
  }
})

test('the selected level sets tiers for every grade, including topics outside the recommended range', () => {
  assert.deepEqual(seriesTiers(0), ['Foundation'])
  assert.deepEqual(seriesTiers(1), ['Foundation', 'Higher'])
  assert.deepEqual(seriesTiers(2), ['Higher'])
  assert.deepEqual(seriesTiers(3), ['Higher'])
  assert.equal(appearances(topic('7.1'), 'Foundation').percentage, 0)
  assert.equal(appearances(topic('7.1'), 'Higher').percentage, 100)
  assert.equal(appearances(topic('3.5'), 'Higher').percentage, 100)
  assert.equal(appearances(topic('1.12'), 'Higher').percentage, 0)
  assert.equal(appearances(topic('1.12'), 'Foundation').percentage, 100)
})

test('grade groups start at the chosen level then wrap, except Higher Plus descends', () => {
  assert.deepEqual(orderedGrades(0), [1, 2, 3, 4, 5, 6, 7, 8])
  assert.deepEqual(orderedGrades(1), [4, 5, 6, 7, 8, 1, 2, 3])
  assert.deepEqual(orderedGrades(2), [6, 7, 8, 1, 2, 3, 4, 5])
  assert.deepEqual(orderedGrades(3), [8, 7, 6, 5, 4, 3, 2, 1])
})
