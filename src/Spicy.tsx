import { ArrowUpRight, CirclePlay, FileText } from 'lucide-preact'
import { resources } from './resources'
import { spicyQuestions } from './spicy-questions'

const directory = resources.find((r) => r.type === 'challenge')
const links = { target: '_blank', rel: 'noopener noreferrer' }

export function Spicy() {
  if (!directory) return <h1>Spicy Questions links are under review</h1>
  return (
    <div class="narrow">
      <a class="text-button" href={directory.url} {...links}>
        {directory.provider} <ArrowUpRight size={17} aria-hidden="true" />
      </a>
      <h1>{directory.title}</h1>
      <p>
        Try a harder GCSE question, then watch the video solution. All questions and videos are by{' '}
        {directory.provider} and open in a new tab.
      </p>
      <div class="spicy-jump" role="group" aria-label="Jump to questions">
        {spicyQuestions
          .filter((q) => q.number % 10 === 1)
          .map(({ number }) => (
            <button
              key={number}
              class="text-button"
              onClick={() => {
                const link = document.getElementById('spicy-' + number)
                link?.focus({ preventScroll: true })
                link?.scrollIntoView({ block: 'start' })
              }}
            >
              {number}–{Math.min(number + 9, spicyQuestions.length)}
            </button>
          ))}
      </div>
      <ol class="spicy-list">
        {spicyQuestions.map(({ number, question, solution }) => (
          <li key={number}>
            <a
              id={'spicy-' + number}
              href={question}
              {...links}
              aria-label={'Question ' + number + ' (PDF)'}
            >
              <FileText size={18} aria-hidden="true" /> Question {number}
            </a>
            <a
              href={solution}
              {...links}
              aria-label={'Video solution for question ' + number + ' on YouTube'}
            >
              <CirclePlay size={18} aria-hidden="true" /> Video solution
            </a>
          </li>
        ))}
      </ol>
    </div>
  )
}
