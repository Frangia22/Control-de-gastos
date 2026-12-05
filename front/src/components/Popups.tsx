import { XMarkIcon } from '@heroicons/react/24/solid'
import { Button } from './ui/Button'

interface PopupsProps {
  message: string
  onClick: () => void
  showMessage: boolean
  className?: string
}

export function Popups ({ message, onClick, showMessage, className = '' }: PopupsProps) {
  if (!showMessage) return null

  return (
    <aside
      role='status'
      aria-live='polite'
      className={`fixed top-[calc(4rem+env(safe-area-inset-top)+0.75rem)] end-4 z-50 lg:bottom-4 lg:top-auto mx-4 flex w-80 max-w-[calc(100vw-2rem)] items-center justify-between gap-4 rounded-ft-lg border border-white/20 px-4 py-3 shadow-lg ${className}`}
    >
      <span className='text-sm font-semibold'>
        {message}
      </span>
      <Button
        type='button'
        variant='ghost'
        onClick={onClick}
        aria-label='Cerrar notificación'
        className='min-h-touch min-w-touch shrink-0 p-2 text-current hover:bg-white/15'
      >
        <XMarkIcon className='h-5 w-5' aria-hidden='true' />
      </Button>
    </aside>
  )
}
