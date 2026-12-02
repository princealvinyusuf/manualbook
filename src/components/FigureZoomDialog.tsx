import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { ZoomRequest } from './GuideSection'

type FigureZoomDialogProps = {
  request: ZoomRequest | null
  open: boolean
  onClose: () => void
}

// A native modal dialog: it traps focus, closes on Escape and returns focus to
// the button that opened it. The last figure stays rendered while the dialog
// animates closed.
export function FigureZoomDialog({
  request,
  open,
  onClose,
}: FigureZoomDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      // Bring the control the step is about into view on small screens.
      const frame = requestAnimationFrame(() => {
        dialog
          .querySelector('.k-target')
          ?.scrollIntoView({ block: 'nearest', inline: 'center' })
      })
      return () => cancelAnimationFrame(frame)
    }
    if (!open && dialog.open) dialog.close()
  }, [open, request])

  return (
    <dialog
      ref={dialogRef}
      className="fig-dialog"
      aria-labelledby="fig-dialog-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialogRef.current?.close()
      }}
    >
      <div className="fig-dialog-inner">
        <div className="fig-dialog-head">
          <p id="fig-dialog-title">{request?.caption}</p>
          <button
            type="button"
            className="icon-button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Tutup gambar"
          >
            <X aria-hidden="true" />
          </button>
        </div>
        <div className="fig-dialog-body">
          {request && (
            <div
              className="kfig"
              role="img"
              aria-label={request.label}
              dangerouslySetInnerHTML={{ __html: request.html }}
            />
          )}
        </div>
        <p className="fig-dialog-hint">
          Geser gambar ke kiri atau kanan untuk melihat seluruh tampilan.
        </p>
      </div>
    </dialog>
  )
}
