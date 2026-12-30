import { ArrowUpRight, BookOpen, FileText, GraduationCap } from 'lucide-preact'
import { gcseByCode } from '../maths-genie'
import { prerequisites } from '../prerequisites'
import { topicHref } from '../topic-links'

export { gcseByCode }

export function TopicResources({ code }: { code: string }) {
  const topic = gcseByCode.get(code)!
  const [, ...skills] = prerequisites[code]
  const links = [
    { label: 'Open topic guide', url: topicHref(code), icon: BookOpen },
    ...(topic.lesson ? [{ label: 'Maths Genie lesson', url: topic.lesson, icon: GraduationCap }] : []),
    ...topic.booklets.map(({ name, questions }) => ({
      label: name || 'Maths Genie practice questions', url: questions, icon: FileText,
    })),
  ]
  return (
    <>
      {links.map(({ label, url, icon: Icon }) => (
        <a key={url} href={url} target="_blank" rel="noopener noreferrer">
          <Icon size={19} />{label}<ArrowUpRight size={17} />
        </a>
      ))}
      {skills.length > 0 && <h3>Related skills</h3>}
      {skills.map(key => (
        <a key={key} href={topicHref(key)} target="_blank" rel="noopener noreferrer">
          {gcseByCode.get(key)!.title}<ArrowUpRight size={17} />
        </a>
      ))}
      <small>Links open in a new tab so you can keep your place.</small>
    </>
  )
}
