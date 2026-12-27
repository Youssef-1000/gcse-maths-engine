// Public 1MA1 series, in reverse chronological order. No summer sittings in 2020 or 2021.
// Use each session as the key: November papers are independent of that year's summer papers.
export const edexcelSessions = [
  'June 2025',
  'November 2024',
  'June 2024',
  'November 2023',
  'June 2023',
  'November 2022',
  'June 2022',
  'November 2021',
  'November 2020',
  'November 2019',
  'June 2019',
  'November 2018',
  'June 2018',
  'November 2017',
  'June 2017',
] as const
export type EdexcelSession = (typeof edexcelSessions)[number]
