import { ArrowUpRight, CirclePlay, FileText } from 'lucide-preact'
import { resources } from './resources'
import { spicyQuestions } from './spicy-questions'

const directory = resources.find((r) => r.type === 'challenge')
const links = { target: '_blank', rel: 'noopener noreferrer' }

function Heat({ count }: { count: number }) {
  return (
    <span class="chillies" role="img" aria-label={count + ' out of 5 chillies'}>
      {Array.from({ length: count }, (_, i) => (
        <svg key={i} viewBox="0 0 24 24" width="19" height="19" aria-hidden="true">
          <path
            fill="#ed432e"
            d="M12 7c3-3 8-2 9 2 2 7-10 15-19 12-.8-.3-.7-1.2 0-1.5C9 17 9 10 12 7Z"
          />
          <path fill="#168558" d="M11 9q2-5 6-4 0-3 3-4l1 2q-2 1-2 3 3 2 2 5l-3-2-2 1-1-2Z" />
          <path
            stroke="#ffb18d"
            stroke-width="1.6"
            stroke-linecap="round"
            fill="none"
            d="M13 11q-1 3-3 5"
          />
        </svg>
      ))}
    </span>
  )
}

export function Spicy() {
  if (!directory) return <h1>Spicy Questions links are under review</h1>
  return (
    <div class="narrow">
      <a class="text-button" href={directory.url} {...links}>
        {directory.provider} <ArrowUpRight size={17} aria-hidden="true" />
      </a>
      <h1>{directory.title}</h1>
      <p>
        More chillies mean a harder question. All questions and videos are by {directory.provider} and
        open in a new tab.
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
        {spicyQuestions.map(({ number, question, solution, chillies }) => (
          <li key={number}>
            <a
              id={'spicy-' + number}
              href={question}
              {...links}
              aria-label={'Question ' + number + ' (PDF)'}
            >
              <FileText size={18} aria-hidden="true" /> Question {number}
            </a>
            <Heat count={chillies} />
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
