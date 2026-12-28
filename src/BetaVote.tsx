import { useRef, useState } from 'preact/hooks'
import { Modal } from './Modal'
import { site } from './sections'

const choices = { gauntlet: 'Grade 9 Gauntlet', connections: 'Maths Connections', forge: 'Equation Forge', all: 'All three challenges', none: 'None of these' }
const storageKey = 'spawnpointmaths.beta.vote.2'
type Choice = keyof typeof choices
let local: Choice | undefined
function previous() {
  try {
    const saved = localStorage.getItem(storageKey)
    if (saved && Object.hasOwn(choices, saved)) return saved as Choice
  } catch { /* Optional browser storage. */ }
  return local
}

export function BetaVote({ compact = false }: { compact?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [picked, pick] = useState<Choice>()
  const [vote, setVote] = useState<Choice>()
  const live = location.origin === new URL(site).origin
  const [blocked, setBlocked] = useState(false)
  function submit() {
    if (!picked) return
    const saved = previous()
    if (saved) return setVote(saved)
    if (live) {
      // Only a fixed event name, on explicit submission. No scores, answers or free text.
      const track = Reflect.get(window, 'gtag')
      if (typeof track !== 'function' || !Reflect.get(window, 'google_tag_manager')) {
        setBlocked(true)
        return
      }
      track('event', 'beta_keep_' + picked)
    }
    local = picked
    setVote(picked)
    try { localStorage.setItem(storageKey, picked) } catch { /* In memory for this visit. */ }
  }
  return (
    <div class="game-beta">
      <button class={compact ? 'beta-label' : 'beta-link'} onClick={() => {
        setVote(previous())
        setBlocked(false)
        ref.current?.showModal()
      }}>{compact ? 'Beta' : 'Vote on the challenges'}</button>
      <Modal title="Help us choose our daily maths challenges" dialogRef={ref}>
        <div class="beta-ballot">
          {vote ? <p role="status">{live ? 'Thanks for voting!' : 'Preview vote saved on this browser only.'} Your choice was <b>{choices[vote]}</b>.</p> : <>
            <p>We’re trying out new daily maths challenges. Which would you most like us to keep?</p>
            {(Object.keys(choices) as Choice[]).map(id => (
              <button key={id} aria-pressed={id === picked} onClick={() => pick(id)}>{choices[id]}</button>
            ))}
            <p>{live ? 'Voting sends your choice through Google Analytics. We remember one vote per browser.' : 'This is a preview. Votes stay on this browser.'}</p>
            {blocked && <p role="alert">Voting is unavailable because analytics hasn’t loaded. Your vote hasn’t been sent.</p>}
            <button disabled={!picked} class="button" onClick={submit}>Submit vote</button>
          </>}
        </div>
      </Modal>
    </div>
  )
}
