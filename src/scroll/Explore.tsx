import { CopyLink } from '../CopyLink'
import { site } from '../sections'
import { BookOpen, Share2 } from 'lucide-preact'
import { useRef, useState } from 'preact/hooks'
import { Modal } from '../Modal'
import { prerequisites } from '../prerequisites'

function Invite() {
  const ref = useRef<HTMLDialogElement>(null)
  async function share() {
    if (navigator.share)
      try {
        await navigator.share({
          title: 'Scroll Revision',
          text: 'Try a few GCSE maths questions with me on SpawnPoint Maths.',
          url: site + 'scroll-revision/',
        })
        return
      } catch (e) {
        if (e instanceof Error && e.name === 'AbortError') return
      }
    if (!ref.current?.open) ref.current?.showModal()
  }
  return (
    <>
      <button
        class="sr-invite-link"
        onClick={() => ref.current?.showModal()}
        aria-label="Share Scroll Revision"
      >
        <Share2 size={19} /> Share Scroll Revision
      </button>
      <Modal title="Invite a friend" dialogRef={ref}>
        <p>Share For You. Your answers and revision plan stay on this device.</p>
        {typeof navigator.share === 'function' && (
          <button class="sr-go" onClick={share}>
            <Share2 size={18} />
            Share invitation
          </button>
        )}
        <CopyLink path="scroll-revision/" />
      </Modal>
    </>
  )
}

type Directory = typeof import('./TopicResources')

export function Explore({ code, inline }: { code: string; inline?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [directory, setDirectory] = useState<Directory>()
  const [failed, setFailed] = useState(false)
  // Keep the topic directory and external booklets out of the initial feed download.
  async function explore() {
    dialog.current?.showModal()
    if (directory) return
    setFailed(false)
    try {
      setDirectory(await import('./TopicResources'))
    } catch {
      setFailed(true)
    }
  }
  return (
    <>
      {inline ? (
        <button class="sr-more" aria-haspopup="dialog" onClick={explore}>Explore resources</button>
      ) : (
        <button class="sr-explore" aria-label="Explore this topic" title="Explore this topic"
          aria-haspopup="dialog" onClick={explore}>
          <BookOpen size={21} />
        </button>
      )}
      <Modal dialogRef={dialog} title={directory?.gcseByCode.get(code)?.title ?? 'Explore this topic'}>
        <div class="sr-resources">
          <p>{prerequisites[code][0]}</p>
          {directory ? (
            <directory.TopicResources code={code} />
          ) : failed ? (
            <button class="sr-go" onClick={explore}>Retry loading resources</button>
          ) : (
            <p role="status">Loading resources…</p>
          )}
          <Invite />
        </div>
      </Modal>
    </>
  )
}
