import assert from 'node:assert/strict'
import test from 'node:test'
import { boards, examPapers, years } from '../src/exam-papers.ts'

test('June papers and schemes are unique public links with the correct tier, type and code', () => {
  const files = new Set<string>()
  for (const board of boards) {
    for (const year of years) {
      for (const tier of ['Foundation', 'Higher'] as const) {
        const papers = examPapers(board, year, tier)
        const first = board === 'OCR' && tier === 'Higher' ? 4 : 1
        const expected = [first, first + 1, first + 2].filter(
          (n) =>
            year !== '2019' ||
            tier !== 'Foundation' ||
            !((board === 'Pearson Edexcel' && n === 2) || (board === 'AQA' && n === 3)),
        )
        assert.deepEqual(
          papers.map((p) => p.number),
          expected,
        )
        for (const { code, number, type, paper, scheme, source } of papers) {
          const nonCalc = board === 'OCR' ? [2, 5] : [1]
          assert.equal(type, nonCalc.includes(number) ? 'Non-calculator' : 'Calculator')
          for (const url of [paper, scheme]) {
            assert.match(url, /^https:\/\/[^?#]+\.pdf$/)
            assert.ok(!files.has(url))
            files.add(url)
          }
          if (board === 'OCR') {
            assert.equal(code, 'J560/0' + number)
            assert.ok(paper.endsWith('-question-paper-paper-' + number + '.pdf'))
            assert.ok(scheme.endsWith('-mark-scheme-paper-' + number + '.pdf'))
          } else if (board === 'Pearson Edexcel') {
            assert.equal(code, '1MA1/' + number + tier[0])
            const id = code.toLowerCase().replace('/', '-')
            assert.ok(paper.includes(id) && scheme.includes(id))
            assert.match(paper, /-que-|-examination-paper-|-qp\./)
            assert.match(scheme, /-rms-|-mark-scheme-|-ms\./)
            assert.equal(source, Number(year) < 2023 ? 'Maths Genie' : board)
          } else {
            assert.equal(code, '8300/' + number + tier[0])
            assert.ok(
              [paper, scheme].every((url) =>
                url.startsWith('https://cdn.sanity.io/files/p28bar15/green/'),
              ),
            )
          }
        }
      }
    }
  }
  assert.equal(files.size, 212)
})

test('AQA June 2025 Foundation paper 1 uses the published 83001F QP and MS assets', () => {
  const [first] = examPapers('AQA', '2025', 'Foundation')
  assert.ok(first.paper.endsWith('/e1b7736f029e91ae154d9a08fd85dfeed7d83e84.pdf'))
  assert.ok(first.scheme.endsWith('/df541b2ac63c4254ed316deef9a7d1d4ce4b2cf4.pdf'))
})
