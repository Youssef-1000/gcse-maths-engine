import { gcseByCode, genieTopics } from './maths-genie.ts'
import { igcseTopics } from './igcse-topics.ts'

function slug(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

// Keep these paths stable when the directory is edited. Disambiguate shared titles.
export const topicPaths = new Map(
  genieTopics.map(({ code, title, grade }) => {
    const suffix = ['2.12', '4.19', '5.2', '7.3'].includes(code) ? '-grade-' + grade : ''
    return [code, 'topics/' + slug(title) + suffix + '/']
  }),
)

const titleCounts = new Map<string, number>()
for (const { title } of igcseTopics) titleCounts.set(title, (titleCounts.get(title) ?? 0) + 1)
for (const { code, title, grade } of igcseTopics) {
  const suffix = titleCounts.get(title)! > 1 ? '-grade-' + grade : ''
  topicPaths.set(code, 'topics/igcse/' + slug(title) + suffix + '/')
}

export function topicHref(code: string, index = 0) {
  const name = index > 0 && gcseByCode.get(code)?.booklets[index]?.name
  return './' + topicPaths.get(code) + (name ? '?booklet=' + slug(name) : '')
}

export function bookletNumber(key: string, name: string | null) {
  if (!name || !key.startsWith('topic/')) return
  const topic = gcseByCode.get(key.slice('topic/'.length))
  const index = topic?.booklets.findIndex((b) => b.name && slug(b.name) === name) ?? -1
  if (index > 0) return String(index + 1)
}
