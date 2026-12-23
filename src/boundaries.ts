import { archive, type Boundaries } from './boundary-data.ts'
import type { ExamBoard } from './timetables.ts'

export type Tier = keyof Boundaries
export const formats = {
  edexcel: { code: '1MA1', count: 3, maximum: 80 },
  aqa: { code: '8300', count: 3, maximum: 80 },
  igcse: { code: '4MA1', count: 2, maximum: 100 },
}

export function seriesFor(board: ExamBoard, regional: boolean) {
  return archive[board].flatMap(series => {
    const rows = regional ? series.regional : series
    return rows ? [{ name: series.name, source: series.source, rows }] : []
  })
}

export function thresholds(rows: Boundaries, tier: Tier) {
  const top = tier === 'Higher' ? 9 : 5
  return rows[tier].map((marks, index) => ({ grade: top - index, marks }))
}

export function resultFor(board: ExamBoard, limits: ReturnType<typeof thresholds>, marks: string[]) {
  const { count, maximum } = formats[board]
  if (marks.length !== count || Array.from(marks).some(m => !validMark(m, maximum))) return
  const total = marks.reduce((sum, m) => sum + Number(m), 0)
  const grade = limits.find(row => total >= row.marks)?.grade ?? 'U'
  const next = limits.findLast(row => total < row.marks)
  return { total, grade, next: next && { grade: next.grade, gap: next.marks - total } }
}

export function validMark(mark: string, maximum: number) {
  return /^\d+$/.test(mark) && Number(mark) <= maximum
}

export function typical(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
  return { median, low: sorted[0], high: sorted[sorted.length - 1] }
}
