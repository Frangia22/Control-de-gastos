import { XMarkIcon } from '@heroicons/react/24/solid'
import { useId, useState, type ReactNode, type TouchEvent } from 'react'

interface ModalProps {
  className?: string
  header: string
  onClick: (event?: React.MouseEvent) => void
  children: ReactNode
}

interface ModalViewProps extends ModalProps {
  onClose?: () => void
}

function ModalHeader ({ title, titleId, onClose }: { title: string; titleId: string; onClose: () => void }) {
  return (
    <header className='flex items-center justify-between border-b border-ft-border px-5 py-4 dark:border-ft-border-dark'>
      <h2 id={titleId} className='text-lg font-semibold text-ft-text dark:text-ft-text-dark'>{title}</h2>
      <button
        type='button'
        aria-label='Cerrar'
        onClick={onClose}
        className='flex min-h-touch min-w-touch items-center justify-center rounded-ft-lg text-ft-text-muted transition-colors hover:bg-ft-surface-muted hover:text-ft-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-ft-primary dark:text-ft-text-muted-dark dark:hover:bg-ft-surface-muted-dark dark:hover:text-ft-text-dark'
      >
        <XMarkIcon className='h-5 w-5' />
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
      className='flex h-6 touch-none items-center justify-center md:hidden'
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

export function Modal ({ className = '', header, onClick, children }: ModalProps) {
  const titleId = useId()
  const close = () => onClick()
  const drag = useDragToClose(close)

  return (
    <div className={className} onClick={onClick}>
      <div
        role='dialog'
        aria-modal='true'
        aria-labelledby={titleId}
        className='fixed inset-x-0 bottom-0 max-h-[90dvh] overflow-y-auto rounded-t-ft-xl border border-ft-border bg-ft-surface shadow-2xl dark:border-ft-border-dark dark:bg-ft-surface-dark md:relative md:inset-x-auto md:bottom-auto md:mx-auto md:mt-[8dvh] md:max-w-2xl md:rounded-ft-xl'
        style={{ transform: drag.transform }}
        onClick={(event) => event.stopPropagation()}
      >
        <DragHandle {...drag} />
        <ModalHeader title={header} titleId={titleId} onClose={close} />
        <div className='p-5 md:p-6'>{children}</div>
      </div>
    </div>
  )
}

export function ModalView ({ className = '', header, onClick, children, onClose }: ModalViewProps) {
  const titleId = useId()
  const close = onClose || (() => onClick())
  const drag = useDragToClose(close)

  return (
    <div className={className} onClick={onClick}>
      <div
        role='dialog'
        aria-modal='true'
        aria-labelledby={titleId}
        className='absolute inset-x-0 bottom-0 max-h-[90dvh] overflow-y-auto rounded-t-ft-xl border border-ft-border bg-ft-surface pb-6 shadow-2xl dark:border-ft-border-dark dark:bg-ft-surface-dark'
        style={{ transform: drag.transform }}
        onClick={(event) => event.stopPropagation()}
      >
        <DragHandle {...drag} />
        <ModalHeader title={header} titleId={titleId} onClose={close} />
        <div className='p-5'>{children}</div>
      </div>
    </div>
  )
}
