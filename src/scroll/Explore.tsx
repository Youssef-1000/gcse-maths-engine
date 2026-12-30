import { BookOpen } from 'lucide-preact'
import { useRef, useState } from 'preact/hooks'
import { Modal } from '../Modal'
import { prerequisites } from '../prerequisites'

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
        </div>
      </Modal>
    </>
  )
}
