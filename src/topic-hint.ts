import { internationalByCode, internationalFor } from './igcse-topics.ts'
import { prerequisites } from './prerequisites.ts'

const hints: Record<string, [string, ...string[]]> = {
  'i5.13': ['Start with a small set of numbers. Put them in order, then find the median and range before comparing two sets.', 'i2.14', 'i4.17'],
  'i7.13': ['A vector with components 3 and 4 forms a right-angled triangle. Its length is √(3² + 4²) = 5.', 'i6.16', 'i4.9'],
  'i8.8': ['The gradient of a curve can change from point to point. Start by finding the gradient of a straight line, then practise simplifying powers of x.', 'i6.7', 'i4.2'],
}

export function topicHint(code: string): [string, ...string[]] {
  const topic = internationalByCode.get(code)
  if (!topic) return prerequisites[code]
  if (!topic.sharedSkill) return hints[code]
  const [hint, ...skills] = prerequisites[topic.sharedSkill]
  const links = skills.flatMap((skill) => {
    const target = internationalFor(skill)
    return target ? [target.code] : []
  })
  return [hint, ...links]
}
