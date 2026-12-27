import { ThemeButton } from './SiteControls'
import { X } from 'lucide-preact'
import type { ComponentChildren, RefObject } from 'preact'

export function Modal({
  dialogRef,
  title,
  children,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>
  title: string
  children: ComponentChildren
}) {
  return (
    <dialog
      aria-label={title}
      ref={dialogRef}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close()
      }}
    >
      <div class="modal-body">
        <div class="row dialog-tools">
          <h2>{title}</h2>
          <ThemeButton className="icon dialog-theme" />
          <button class="icon" autoFocus aria-label="Close" onClick={() => dialogRef.current?.close()}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
