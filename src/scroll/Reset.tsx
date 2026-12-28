import { RotateCcw } from 'lucide-preact'
import { useRef } from 'preact/hooks'
import { Modal } from '../Modal'
import './reset.css'

export function Reset({ reset, compact = false }: { reset: () => void; compact?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button
        class={compact ? 'sr-round' : 'rp-more'}
        aria-label="Reset Scroll Revision"
        title="Reset Scroll Revision"
        onClick={() => dialog.current?.showModal()}
      >
        {compact ? <RotateCcw size={18} /> : 'Reset Scroll Revision'}
      </button>
      <Modal title="Start fresh?" dialogRef={dialog}>
        <p>
          This clears your Scroll Revision answers, personalised plan, both Formula Recall histories
          and automatic level estimate on this browser. Your exam board, manually chosen level and
          daily maths challenges stay as they are.
        </p>
        <div class="sr-reset">
          <button onClick={() => dialog.current?.close()}>Cancel</button>
          <button
            class="button"
            onClick={() => {
              dialog.current?.close()
              reset()
            }}
          >
            Reset and start fresh
          </button>
        </div>
      </Modal>
    </>
  )
}
