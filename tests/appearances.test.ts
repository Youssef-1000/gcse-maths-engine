import test from 'node:test'
import assert from 'node:assert/strict'
import { appearances, reviewedSeries, seriesTags, seriesTiers } from '../src/appearances.ts'
import { genieTopics, orderedGrades } from '../src/maths-genie.ts'
import { edexcelSessions, edexcelPapers } from '../src/edexcel.ts'

const topic = (code: string) => genieTopics.find((t) => t.code === code)!

test('15 Edexcel GCSE series have unique 1MA1 papers and mark schemes in chronological order, newest first', () => {
  const urls = new Set<string>()
  const schemes = new Set<string>()
  const answers = new Set<string>()
  const sessions = []
  for (let year = 2025; year >= 2017; year--) {
    if (year < 2025) sessions.push('November ' + year)
    if (year !== 2020 && year !== 2021) sessions.push('June ' + year)
  }
  assert.deepEqual(edexcelSessions, sessions)
  for (const session of edexcelSessions) {
    for (const tier of ['Foundation', 'Higher'] as const) {
      const papers = edexcelPapers(session, tier)
      assert.equal(papers.length, 3)
      papers.forEach(({ paper, scheme, source, code, number, type, answer }, i) => {
        const id = String(i + 1) + tier[0]
        assert.equal(code, '1MA1/' + id)
        assert.equal(number, i + 1)
        assert.equal(type, i === 0 ? 'Non-calculator' : 'Calculator')
        urls.add(paper)
        schemes.add(scheme)
        if (source === 'Physics & Maths Tutor') {
          const date = session.replace('November', 'Nov').replace(' ', '%20')
          for (const [file, kind] of [
            [paper, 'QP'],
            [scheme, 'MS'],
          ]) {
            assert.equal(
              file,
              'https://pmt.physicsandmathstutor.com/download/Maths/GCSE/Past-Papers/Edexcel/Paper-' +
                id +
                '/' +
                kind +
                '/' +
                date +
                '%20' +
                kind +
                '.pdf',
            )
          }
        } else {
          assert.ok(session.startsWith('June'))
          assert.ok(['Maths Genie', 'Pearson Edexcel'].includes(source))
        }
        if (session === 'November 2020' || session === 'June 2025') assert.equal(answer, undefined)
        else {
          assert.equal(answer?.provider, 'Maths Genie')
          answers.add(answer!.url)
        }
      })
    }
  }
  assert.equal(urls.size, 90)
  assert.equal(schemes.size, 90)
  assert.equal(answers.size, 78)
})

test('the sample contains only the 78 tagged Edexcel papers, in paper order', () => {
  assert.deepEqual(
    reviewedSeries,
    edexcelSessions.filter((s) => s !== 'November 2017' && s !== 'November 2019'),
  )
  for (const session of reviewedSeries) {
    for (const tier of ['Foundation', 'Higher'] as const) {
      const rows = seriesTags[session][tier]
      assert.equal(rows.length, 3)
      for (const row of rows) {
        const codes = row.split(' ')
        assert.equal(new Set(codes).size, codes.length)
        for (const code of codes) assert.ok(topic(code), code)
      }
    }
  }
})

test('each series counts once per tier, including separate June and November sittings', () => {
  const result = appearances(topic('4.3'), 'Foundation')
  assert.equal(result.total, 13)
  assert.equal(result.percentage, 92)
  assert.deepEqual(result.matches.slice(0, 3), [
    { session: 'June 2025', indices: [0, 1] },
    { session: 'November 2024', indices: [2] },
    { session: 'June 2024', indices: [1, 2] },
  ])
  assert.equal(appearances(topic('7.10'), 'Higher').percentage, 31)
  for (const entry of genieTopics) {
    for (const tier of ['Foundation', 'Higher'] as const) {
      const { matches, total, percentage } = appearances(entry, tier)
      assert.equal(total, 13)
      assert.equal(new Set(matches.map((m) => m.session)).size, matches.length)
      assert.equal(percentage, Math.round((matches.length * 100) / total))
    }
  }
})

test('the selected level sets tiers for every grade, including topics outside the recommended range', () => {
  assert.deepEqual(seriesTiers(0), ['Foundation'])
  assert.deepEqual(seriesTiers(1), ['Foundation', 'Higher'])
  assert.deepEqual(seriesTiers(2), ['Higher'])
  assert.deepEqual(seriesTiers(3), ['Higher'])
  assert.equal(appearances(topic('7.1'), 'Foundation').percentage, 0)
  assert.equal(appearances(topic('7.16'), 'Higher').percentage, 100)
  assert.equal(appearances(topic('3.5'), 'Higher').percentage, 100)
  assert.equal(appearances(topic('1.12'), 'Higher').percentage, 0)
  assert.equal(appearances(topic('1.12'), 'Foundation').percentage, 62)
})

test('grade groups start at the chosen level then wrap, except Higher Plus descends', () => {
  assert.deepEqual(orderedGrades(0), [1, 2, 3, 4, 5, 6, 7, 8])
  assert.deepEqual(orderedGrades(1), [4, 5, 6, 7, 8, 1, 2, 3])
  assert.deepEqual(orderedGrades(2), [6, 7, 8, 1, 2, 3, 4, 5])
  assert.deepEqual(orderedGrades(3), [8, 7, 6, 5, 4, 3, 2, 1])
})
