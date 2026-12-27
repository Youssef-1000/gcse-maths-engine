import test from 'node:test'
import assert from 'node:assert/strict'
import { appearances, reviewedSeries, seriesTiers } from '../src/appearances.ts'
import { questionTopics } from '../src/question-topics.ts'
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
          assert.equal(source, session === 'June 2018' ? 'Maths Genie' : 'Pearson Edexcel')
          if (source === 'Pearson Edexcel') {
            for (const [url, kind] of [
              [paper, 'que'],
              [scheme, '(?:rms|msc)'],
            ]) {
              assert.equal(new URL(url).hostname, 'qualifications.pearson.com')
              assert.match(url, new RegExp(`/1ma1[-_]${id}[-_]${kind}[-_][0-9]{8}[.]pdf$`, 'i'))
            }
          }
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

test('every reviewed paper has one entry per numbered question, in paper order', () => {
  // Last numbered question in each Pearson paper, 1F, 2F, 3F, 1H, 2H, 3H.
  const lengths = {
    'June 2025': [26, 29, 30, 17, 23, 23],
    'November 2024': [26, 28, 27, 20, 22, 23],
    'June 2024': [28, 28, 29, 23, 22, 21],
    'November 2023': [27, 30, 29, 22, 21, 24],
    'June 2023': [31, 28, 28, 24, 24, 24],
    'November 2022': [26, 26, 30, 24, 24, 26],
    'June 2022': [30, 28, 30, 21, 22, 22],
    'November 2021': [28, 28, 28, 22, 21, 23],
    'November 2020': [30, 29, 29, 23, 22, 21],
    'November 2019': [29, 30, 30, 22, 25, 24],
    'June 2019': [29, 29, 30, 22, 20, 23],
  }
  assert.deepEqual(reviewedSeries, Object.keys(lengths))
  let total = 0
  for (const session of reviewedSeries) {
    const { Foundation, Higher } = questionTopics[session]
    const papers = [...Foundation, ...Higher].map((row) => row.split(' '))
    assert.deepEqual(
      papers.map((row) => row.length),
      lengths[session],
      session,
    )
    for (const entry of papers.flat()) {
      total++
      if (entry === '-') continue
      const codes = entry.split(',')
      assert.equal(new Set(codes).size, codes.length)
      for (const code of codes) assert.ok(topic(code), code)
    }
  }
  assert.equal(total, 1683)
})

test('multi-skill questions and shared papers have consistent tags', () => {
  // Venn diagrams and conditional probability in the same question.
  assert.equal(questionTopics['June 2025'].Higher[2].split(' ')[17], '5.23,7.17')
  // Recognising a radius or diameter alone does not test area or circumference.
  assert.equal(questionTopics['June 2023'].Foundation[0].split(' ')[5], '-')
  // November 2019 2F has non-standard PDF text encoding. The graphs in Q25 are also 2H Q5.
  const session = questionTopics['November 2019']
  assert.equal(session.Foundation[1].split(' ')[24], '5.10')
  assert.deepEqual(
    session.Foundation[1].split(' ').slice(20, 29),
    session.Higher[1].split(' ').slice(0, 9),
  )
})

test('each series counts once per tier across all papers and questions', () => {
  const result = appearances(topic('4.3'), 'Foundation')
  assert.equal(result.percentage, 100)
  assert.deepEqual(result.matches[0], {
    session: 'June 2025',
    papers: [
      { index: 0, questions: [19] },
      { index: 1, questions: [20] },
    ],
  })
  assert.deepEqual(appearances(topic('1.12'), 'Foundation').matches[0], {
    session: 'June 2025',
    papers: [{ index: 2, questions: [9, 28] }],
  })
  for (const entry of genieTopics) {
    for (const tier of ['Foundation', 'Higher'] as const) {
      const { matches, total, percentage } = appearances(entry, tier)
      assert.equal(total, 11)
      const expected = reviewedSeries.flatMap((session) => {
        const papers = questionTopics[session][tier].flatMap((row, index) => {
          const questions = row.split(' ').flatMap((tags, i) =>
            tags.split(',').includes(entry.code) ? [i + 1] : [],
          )
          return questions.length ? [{ index, questions }] : []
        })
        return papers.length ? [{ session, papers }] : []
      })
      assert.deepEqual(matches, expected, entry.code + ' ' + tier)
      assert.equal(percentage, Math.round((expected.length * 100) / total))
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
  assert.equal(appearances(topic('1.12'), 'Higher').percentage, 27)
  assert.equal(appearances(topic('1.12'), 'Foundation').percentage, 73)
})

test('grade groups start at the chosen level then wrap, except Higher Plus descends', () => {
  assert.deepEqual(orderedGrades(0), [1, 2, 3, 4, 5, 6, 7, 8])
  assert.deepEqual(orderedGrades(1), [4, 5, 6, 7, 8, 1, 2, 3])
  assert.deepEqual(orderedGrades(2), [6, 7, 8, 1, 2, 3, 4, 5])
  assert.deepEqual(orderedGrades(3), [8, 7, 6, 5, 4, 3, 2, 1])
})
