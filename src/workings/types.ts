// PDF pages include the cover. The topic is the first GCSE tag for the printed question.
export type Working = [
  paper: `${1 | 2 | 3}${'F' | 'H'}`,
  number: number,
  pages: number | [first: number, last: number],
  topic: string,
  hint: string,
  steps: [string, string, ...string[]],
  answer: string,
]
