import type { TargetedMouseEvent } from 'preact'
import type { ExamBoard } from './timetables'
import type { Level } from '../engine/index.ts'
import type { GenieTopic } from './maths-genie'
import type { appearances } from './appearances'
import { resources } from './resources'
import { navigate } from './navigation'

export function directoryFor(international: boolean) {
  return resources.find((r) => r.type === (international ? 'international-booklets' : 'booklets'))
}

export function Provider({ international = false }: { international?: boolean }) {
  const directory = directoryFor(international)
  if (!directory) return <>Maths Genie</>
  return (
    <a class="provider-credit" href={directory.url} target="_blank" rel="noopener noreferrer">
      Maths Genie
    </a>
  )
}

// Static pages have no saved board. Only show a match after loading the preference.
export function hasSeries(board?: ExamBoard) {
  return board === 'edexcel'
}

export type TopicProps = { topic: GenieTopic; level: Level }

function frequencyTone(percentage: number) {
  if (percentage >= 75) return 'teal'
  if (percentage >= 50) return 'blue'
  if (percentage >= 25) return 'amber'
  if (percentage > 0) return 'rose'
  return 'slate'
}

export function Frequency({
  result,
  dual = false,
}: {
  result: ReturnType<typeof appearances>
  dual?: boolean
}) {
  const { percentage, matches, total, tier } = result
  const description = `${tier} · ${percentage}% (${matches.length} of ${total} series)`
  return (
    <span
      class={'topic-percent ' + frequencyTone(percentage)}
      title={description}
      role="img"
      aria-label={description}
    >
      {dual && <span>{tier[0]}</span>}
      {percentage}%
    </span>
  )
}

type LinkClick = TargetedMouseEvent<HTMLAnchorElement>
export type ListState = { value: string; filter: string; code: string }

export function plainClick(e: LinkClick) {
  return e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey
}

// Keep search terms and return links in the current tab's history, out of shared URLs.
export function openTopic(e: LinkClick, label: string, list?: ListState) {
  if (!plainClick(e)) return
  e.preventDefault()
  if (list) history.replaceState({ topicList: list }, '')
  const from = location.pathname + location.search
  navigate(e.currentTarget.href, { topicBack: { from, label } })
}
