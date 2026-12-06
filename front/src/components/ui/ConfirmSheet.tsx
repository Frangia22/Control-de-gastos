import { useId } from 'react'
import type { ReactNode } from 'react'
import { ModalView } from '../Modal'
import { Button } from './Button'

interface ConfirmSheetProps {
  open: boolean
  title: string
  /** Plain-language consequence, naming what will be affected. */
  message: ReactNode
  confirmLabel: string
  cancelLabel?: string
  destructive?: boolean
  busy?: boolean
  onConfirm: () => void
  onCancel: () => void
}

/** Confirmation sheet that replaces `window.confirm`; focus starts on the safe action. */
export function ConfirmSheet ({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancelar',
  destructive = true,
  busy = false,
  onConfirm,
  onCancel
}: ConfirmSheetProps) {
  const descriptionId = useId()

  return (
    <ModalView
      header={title}
      describedBy={descriptionId}
      open={open}
      onClose={onCancel}
      footer={(
        <div className='flex flex-col-reverse gap-3 sm:flex-row sm:justify-end'>
          <Button type='button' variant='secondary' className='w-full sm:w-auto' data-autofocus onClick={onCancel}>{cancelLabel}</Button>
          <Button
            type='button'
            variant={destructive ? 'destructive' : 'primary'}
            className='w-full sm:w-auto'
            disabled={busy}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      )}
    >
      <p id={descriptionId} className='m-0 text-sm leading-6 text-ft-text dark:text-ft-text-dark'>{message}</p>
    </ModalView>
  )
}
