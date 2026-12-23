import assert from 'node:assert/strict'
import test from 'node:test'
import { nextExam, ukDate } from '../src/timetables.ts'

test('count from UK calendar days, including midnight in British Summer Time', () => {
  assert.equal(ukDate(new Date('2027-05-13T22:59:59Z')), '2027-05-13')
  assert.equal(ukDate(new Date('2027-05-13T23:00:00Z')), '2027-05-14')
  assert.equal(ukDate(new Date('2027-01-01T23:00:00Z')), '2027-01-01')
  assert.equal(nextExam('edexcel', 'Maths A', '2027-03-27')?.days, 48)
})

test('GCSE boards share dates but use their own final timetables and paper codes', () => {
  for (const board of ['edexcel', 'aqa'] as const) {
    const next = (date: string) => nextExam(board, 'Maths B', date)!
    const first = next('2027-05-13')
    assert.equal(first.days, 1)
    assert.equal(first.code, board === 'edexcel' ? '1MA1' : '8300')
    assert.equal(new URL(first.source).host, board === 'edexcel' ? 'qualifications.pearson.com' : 'www.aqa.org.uk')
    assert.deepEqual(first.papers.map((p) => p.date), ['2027-05-14', '2027-05-27', '2027-06-14'])
    assert.equal(next('2027-05-14').days, 0)
    assert.equal(next('2027-05-15').next, 1)
    assert.equal(next('2027-05-28').next, 2)
    assert.equal(next('2027-06-14').days, 0)
    const resit = next('2027-06-15')
    assert.equal(resit.next, 0)
    assert.notEqual(resit.source, first.source)
    assert.deepEqual(resit.papers.map((p) => p.date), ['2027-11-03', '2027-11-05', '2027-11-09'])
    assert.equal(next('2027-11-10'), undefined)
  }
})

test('iGCSE Maths A and B each have two standard papers with distinct series boundaries', () => {
  const mathsA = nextExam('igcse', 'Maths A', '2027-05-20')!
  assert.equal(mathsA.code, '4MA1')
  assert.equal(mathsA.next, 1)
  assert.deepEqual(mathsA.papers.map((p) => p.date), ['2027-05-14', '2027-05-27'])
  assert.deepEqual(nextExam('igcse', 'Maths A', '2027-05-28')?.papers.map((p) => p.date),
    ['2027-11-03', '2027-11-05'])
  const mathsB = nextExam('igcse', 'Maths B', '2027-05-20')!
  assert.equal(mathsB.code, '4MB1')
  assert.equal(mathsB.next, 0)
  assert.equal(mathsB.papers[0].session, 'Afternoon')
  assert.deepEqual(mathsB.papers.map((p) => p.date), ['2027-06-07', '2027-06-14'])
  assert.deepEqual(nextExam('igcse', 'Maths B', '2027-06-15')?.papers.map((p) => p.date),
    ['2027-10-29', '2027-11-10'])
})
