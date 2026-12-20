import { XMarkIcon } from '@heroicons/react/24/solid'
import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode, type RefObject, type SyntheticEvent, type TouchEvent } from 'react'

interface SheetProps {
  header: string
  describedBy?: string
  open?: boolean
  onClose: () => void
  footer?: ReactNode
  children: ReactNode
}

interface ModalProps {
  header: string
  onClick: (event?: React.MouseEvent) => void
  open?: boolean
  footer?: ReactNode
  children: ReactNode
}

interface ModalViewProps {
  header: string
  describedBy?: string
  onClose: () => void
  open?: boolean
  footer?: ReactNode
  children: ReactNode
}

function ModalHeader ({ title, titleId, titleRef, onClose }: { title: string; titleId: string; titleRef: RefObject<HTMLHeadingElement | null>; onClose: () => void }) {
  return (
    <header className='flex shrink-0 items-center justify-between border-b border-ft-border px-5 py-4 dark:border-ft-border-dark'>
      <h1 id={titleId} ref={titleRef} tabIndex={-1} className='m-0 text-lg outline-none font-semibold text-ft-text dark:text-ft-text-dark'>{title}</h1>
      <button
        type='button'
        aria-label='Cerrar'
        onClick={onClose}
        className='flex min-h-touch min-w-touch items-center justify-center rounded-ft-lg text-ft-text-muted transition-colors hover:bg-ft-surface-muted hover:text-ft-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-ft-primary dark:text-ft-text-muted-dark dark:hover:bg-ft-surface-muted-dark dark:hover:text-ft-text-dark'
      >
        <XMarkIcon className='h-5 w-5' aria-hidden='true' />
      </button>
    </header>
  )
}

function DragHandle ({
  onTouchStart,
  onTouchMove,
  onTouchEnd
}: {
  onTouchStart: (event: TouchEvent) => void
  onTouchMove: (event: TouchEvent) => void
  onTouchEnd: () => void
}) {
  return (
    <div
      aria-hidden='true'
      className='flex h-6 shrink-0 touch-none items-center justify-center md:hidden'
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      <span className='h-1 w-10 rounded-full bg-ft-border dark:bg-ft-border-dark' />
    </div>
  )
}

function useDragToClose (onClose: () => void) {
  const [startY, setStartY] = useState(0)
  const [currentY, setCurrentY] = useState(0)
  const [isDragging, setIsDragging] = useState(false)

  const handleTouchStart = (event: TouchEvent) => {
    setStartY(event.touches[0].clientY)
    setIsDragging(true)
  }

  const handleTouchMove = (event: TouchEvent) => {
    if (!isDragging) return
    setCurrentY(Math.max(0, event.touches[0].clientY - startY))
  }

  const handleTouchEnd = () => {
    setIsDragging(false)
    if (currentY > 100) onClose()
    setCurrentY(0)
  }

  return {
    transform: isDragging ? `translateY(${currentY}px)` : 'translateY(0)',
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd
  }
}

/**
 * Bottom sheet on mobile, centred dialog from `md`. It is a native modal <dialog>,
 * so it renders in the top layer (always above the fixed bottom bar) and the browser
 * provides the inert page, focus containment, Escape and focus return.
 */
function DialogSheet ({ header, describedBy, open = true, onClose, footer, children }: SheetProps) {
  const titleId = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const drag = useDragToClose(onClose)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      // Land on an explicit safe target when one is marked, else on the title (announced by
      // screen readers) rather than ringing the close button.
      const target = dialog.querySelector<HTMLElement>('[data-autofocus]') ?? titleRef.current
      target?.focus({ preventScroll: true })
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  const handleCancel = (event: SyntheticEvent) => {
    event.preventDefault()
    onClose()
  }

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={describedBy}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      className='ft-dialog text-ft-text dark:text-ft-text-dark'
    >
      <div
        className='flex max-h-[90dvh] flex-col rounded-t-ft-xl border border-ft-border bg-ft-surface shadow-2xl dark:border-ft-border-dark dark:bg-ft-surface-dark md:rounded-ft-xl'
        style={{ transform: drag.transform }}
      >
        <DragHandle
          onTouchStart={drag.handleTouchStart}
          onTouchMove={drag.handleTouchMove}
          onTouchEnd={drag.handleTouchEnd}
        />
        <ModalHeader title={header} titleId={titleId} titleRef={titleRef} onClose={onClose} />
        <div data-modal-body className='min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 md:p-6'>{children}</div>
        {footer && (
          <div
            data-modal-footer
            className='shrink-0 border-t border-ft-border bg-ft-surface px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4 dark:border-ft-border-dark dark:bg-ft-surface-dark md:px-6 md:pb-4'
          >
            {footer}
          </div>
        )}
      </div>
    </dialog>
  )
}

export function Modal ({ header, onClick, open, footer, children }: ModalProps) {
  return (
    <DialogSheet header={header} open={open} footer={footer} onClose={() => onClick()}>
      {children}
    </DialogSheet>
  )
}

export function ModalView ({ header, describedBy, onClose, open, footer, children }: ModalViewProps) {
  return (
    <DialogSheet header={header} describedBy={describedBy} open={open} footer={footer} onClose={onClose}>
      {children}
    </DialogSheet>
  )
}
