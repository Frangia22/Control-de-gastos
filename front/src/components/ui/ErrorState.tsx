import { Button } from './Button'

interface ErrorStateProps {
  title?: string
  message: string
  onRetry?: () => void
}

export function ErrorState ({
  title = 'Algo salió mal',
  message,
  onRetry
}: ErrorStateProps) {
  return (
    <div
      className='rounded-ft-lg border border-ft-danger/30 bg-ft-danger/10 px-4 py-3 text-ft-text dark:text-ft-text-dark'
      role='alert'
    >
      <p className='font-semibold'>{title}</p>
      <p className='mt-1 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>{message}</p>
      {onRetry && (
        <Button variant='secondary' className='mt-3' onClick={onRetry}>
          Reintentar
        </Button>
      )}
    </div>
  )
}
