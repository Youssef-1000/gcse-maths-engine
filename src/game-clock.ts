import { ukDate } from './timetables.ts'
export const dayKey = (now = Date.now()) => ukDate(new Date(now))
export function nextMidnight(date: string) {
  const utc = Date.parse(date) + 86400000
  return dayKey(utc - 3600000) === date ? utc : utc - 3600000
}
export function duration(ms: number, countdown = false) {
  const seconds = Math.max(0, Math.floor(ms / 1000))
  const values = [Math.floor(seconds / 60) % 60, seconds % 60]
  if (countdown || seconds >= 3600) values.unshift(Math.floor(seconds / 3600))
  return values.map(n => String(n).padStart(2, '0')).join(':')
}
