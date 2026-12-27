// Count calendar dates independently of the 23/25-hour days in Europe/London.
export const launch = '2026-12-27'
export const challengeNumber = (date: string) => 1 + (Date.parse(date) - Date.parse(launch)) / 86_400_000
