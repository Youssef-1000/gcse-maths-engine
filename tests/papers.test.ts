import assert from 'node:assert/strict'
import test from 'node:test'
import { boards, examPapers, years, type Tier } from '../src/exam-papers.ts'
import { internationalPapers, internationalYears } from '../src/igcse.ts'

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

test('GCSE model answers match the published board, tier, paper and June series', () => {
  const files = new Set<string>()
  for (const board of boards) {
    for (const year of years) {
      for (const tier of ['Foundation', 'Higher'] as const) {
        for (const { number, answer } of examPapers(board, year, tier)) {
          if (year === '2025' || (board === 'OCR' && Number(year) > 2019)) {
            assert.equal(answer, undefined)
            continue
          }
          assert.ok(answer)
          assert.ok(!files.has(answer.url))
          files.add(answer.url)
          const url = new URL(answer.url)
          if (board === 'Pearson Edexcel') {
            assert.equal(answer.provider, 'Maths Genie')
            assert.equal(url.hostname, 'old-asset.mathsgenie.co.uk')
            const month = number === 1 && Number(year) >= 2023 ? 'may' : 'june'
            assert.equal(url.pathname, `/papers/${number}${tier[0].toLowerCase()}${month}${year}ans.pdf`)
          } else {
            assert.equal(answer.provider, 'Physics & Maths Tutor')
            assert.equal(url.hostname, 'pmt.physicsandmathstutor.com')
            const suffix = board === 'OCR' ? '' : tier[0]
            const ext =
              board === 'AQA' && number === 2 && tier === 'Foundation' && year === '2019' ? 'PDF' : 'pdf'
            assert.ok(
              decodeURI(url.pathname).endsWith(
                `/${board}/Paper-${number}${suffix}/MA/June ${year} MA.${ext}`,
              ),
            )
          }
        }
      }
    }
  }
  assert.equal(files.size, 70)
})

test('Edexcel IGCSE papers stay within one specification, tier and regional variant', () => {
  const files = new Set<string>()
  for (const course of ['Maths A', 'Maths B'] as const) {
    const a = course === 'Maths A'
    for (const tier of (a ? ['Foundation', 'Higher'] : ['Higher']) as Tier[]) {
      for (const year of internationalYears) {
        for (const regional of [false, true]) {
          const series = internationalPapers(course, year, tier, regional)
          assert.deepEqual(
            series.map((p) => p.number),
            [1, 2],
          )
          for (const { number, code, paper, scheme, answer } of series) {
            const id = number + (a ? tier[0] : '')
            assert.equal(code, (a ? '4MA1/' : '4MB1/0') + id + (regional ? 'R' : ''))
            if (a && Number(year) <= 2023) assert.equal(answer?.provider, 'Physics & Maths Tutor')
            else assert.equal(answer, undefined)
            for (const [kind, url] of Object.entries({ QP: paper, MS: scheme, MA: answer?.url })) {
              if (!url) continue
              assert.ok(!files.has(url))
              files.add(url)
              assert.equal(new URL(url).origin, 'https://pmt.physicsandmathstutor.com')
              assert.ok(
                decodeURI(url).endsWith(
                  `/Edexcel-IGCSE-${a ? 'A' : 'B'}/Paper-${id}/${kind}/June ${year}${regional ? ' (R)' : ''} ${kind}.pdf`,
                ),
              )
            }
          }
        }
      }
    }
  }
  assert.equal(files.size, 176)
})
