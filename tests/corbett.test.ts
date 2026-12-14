import test from 'node:test'
import assert from 'node:assert/strict'
import { dailyLinks } from '../src/corbett-calendar.ts'

test('each calendar day has a distinct Corbettmaths worksheet and solution for every level', () => {
  const files = new Set<string>()
  for (let month = 1; month <= 12; month++) {
    const last = new Date(2024, month, 0).getDate()
    for (let day = 1; day <= last; day++) {
      for (const level of [0, 1, 2, 3] as const) {
        for (const url of Object.values(dailyLinks(level, month, day))) {
          assert.match(url, /^https:\/\/corbettmaths\.com\/wp-content\/uploads\/\d{4}\/\d{2}\/[\w-]+\.pdf$/)
          files.add(url)
        }
      }
    }
    assert.throws(() => dailyLinks(0, month, last + 1), RangeError)
  }
  assert.equal(files.size, 366 * 4 * 2)
  assert.throws(() => dailyLinks(0, 0, 1), RangeError)
  assert.throws(() => dailyLinks(0, 13, 1), RangeError)
  assert.throws(() => dailyLinks(0, 2, 0), RangeError)
})

test('Corbettmaths revisions and irregular filenames override the monthly patterns', () => {
  assert.ok(dailyLinks(0, 1, 21).worksheet.endsWith('/2021/09/Foundation-Jan-21-1.pdf'))
  assert.ok(dailyLinks(1, 4, 10).worksheet.endsWith('/2021/07/April-FP_Part10-1.pdf'))
  assert.ok(dailyLinks(2, 9, 1).worksheet.endsWith('/2025/08/Sept-1-Higher.pdf'))
  assert.ok(dailyLinks(3, 8, 3).worksheet.endsWith('/2021/08/Higher-Plus-Aug_Part3-1.pdf'))
  assert.ok(dailyLinks(0, 2, 29).solutions.endsWith('/2016/10/february-29-f.pdf'))
  assert.ok(dailyLinks(1, 1, 15).solutions.endsWith('/2022/01/january-15th-fp.pdf'))
})
