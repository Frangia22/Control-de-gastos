import { XMarkIcon } from '@heroicons/react/24/solid'
import { Button } from './ui/Button'

interface PopupsProps {
  message: string
  onClick: () => void
  showMessage: boolean
  /** Ledger look: hairline surface with a coloured start edge. Overrides `className` colours. */
  tone?: 'success' | 'error'
  className?: string
}

const TONES = {
  success: { edge: 'border-s-4 border-s-ft-success bg-ft-surface text-ft-text dark:bg-ft-surface-dark dark:text-ft-text-dark border-ft-border dark:border-ft-border-dark', prefix: 'Listo:' },
  error: { edge: 'border-s-4 border-s-ft-danger bg-ft-surface text-ft-text dark:bg-ft-surface-dark dark:text-ft-text-dark border-ft-border dark:border-ft-border-dark', prefix: 'Error:' }
}

export function Popups ({ message, onClick, showMessage, tone, className = '' }: PopupsProps) {
  if (!showMessage) return null
  const toneStyle = tone ? TONES[tone] : null

  return (
    <aside
      role='status'
      aria-live='polite'
      className={`fixed top-[calc(4rem+env(safe-area-inset-top)+0.75rem)] end-4 z-50 lg:bottom-4 lg:top-auto mx-4 flex w-80 max-w-[calc(100vw-2rem)] items-center justify-between gap-4 rounded-ft-lg border px-4 py-3 shadow-lg ${toneStyle ? toneStyle.edge : `border-white/20 ${className}`}`}
    >
      <span className='text-sm font-semibold'>
        {toneStyle && <span className='sr-only'>{toneStyle.prefix} </span>}
        {message}
      </span>
      <Button
        type='button'
        variant='ghost'
        onClick={onClick}
        aria-label='Cerrar notificación'
        className={`min-h-touch min-w-touch shrink-0 p-2 text-current ${toneStyle ? '' : 'hover:bg-white/15'}`}
      >
        <XMarkIcon className='h-5 w-5' aria-hidden='true' />
      </Button>
    </aside>
  )
}
