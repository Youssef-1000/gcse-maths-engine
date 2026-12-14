import { X } from 'lucide-preact'
import type { ComponentChildren, RefObject } from 'preact'

export function Modal({
  dialogRef,
  title,
  onClose,
  children,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>
  title: string
  onClose?: () => void
  children: ComponentChildren
}) {
  return (
    <dialog
      aria-label={title}
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close()
      }}
    >
      <div class="modal-body">
        <div class="row">
          <h2>{title}</h2>
          <button class="icon" aria-label="Close" onClick={() => dialogRef.current?.close()}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
