import type { ChangeEventHandler } from 'react'
import { Dropdown } from './Input'
import { Button } from './ui/Button'

interface Currency {
  code: string
  name: string
}

interface CurrencySelectorProps {
  currencies: Currency[]
  value: string
  onChange: ChangeEventHandler<HTMLSelectElement>
  label?: string
  disabled?: boolean
}

export function CurrencySelector ({
  currencies,
  value,
  onChange,
  label = 'Moneda',
  disabled = false
}: CurrencySelectorProps) {
  const options = currencies.map((currency) => ({
    id: currency.code,
    name: `${currency.code} — ${currency.name}`
  }))

  return (
    <Dropdown
      label={label}
      value={value}
      onChange={onChange}
      options={options}
      disabled={disabled}
    />
  )
}

interface CurrencyChangeConfirmProps {
  visible: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function CurrencyChangeConfirm ({
  visible,
  onConfirm,
  onCancel
}: CurrencyChangeConfirmProps) {
  if (!visible) return null

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4' role='presentation'>
      <section
        role='alertdialog'
        aria-modal='true'
        aria-labelledby='currency-change-title'
        aria-describedby='currency-change-description'
        className='w-full max-w-md rounded-ft-xl border border-ft-border bg-ft-surface p-6 shadow-xl dark:border-ft-border-dark dark:bg-ft-surface-dark'
      >
        <h2 id='currency-change-title' className='text-lg font-semibold text-ft-text dark:text-ft-text-dark'>
          Cambiar moneda
        </h2>
        <p id='currency-change-description' className='mt-3 text-sm leading-6 text-ft-text-muted dark:text-ft-text-muted-dark'>
          El monto numérico no se convertirá automáticamente a la nueva moneda. ¿Desea continuar?
        </p>
        <div className='mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end'>
          <Button type='button' variant='secondary' className='w-full sm:w-auto' onClick={onCancel}>
            Cancelar
          </Button>
          <Button type='button' className='w-full sm:w-auto' onClick={onConfirm}>
            Confirmar
          </Button>
        </div>
      </section>
    </div>
  )
}
