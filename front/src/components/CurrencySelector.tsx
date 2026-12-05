import type { ChangeEventHandler } from 'react'
import { Dropdown } from './Input'
import { Button } from './ui/Button'
import { ModalView } from './Modal'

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
  return (
    <ModalView
      header='Cambiar moneda'
      describedBy='currency-change-description'
      open={visible}
      onClose={onCancel}
      footer={(
        <div className='flex flex-col-reverse gap-3 sm:flex-row sm:justify-end'>
          <Button type='button' variant='secondary' className='w-full sm:w-auto' onClick={onCancel}>
            Cancelar
          </Button>
          <Button type='button' className='w-full sm:w-auto' onClick={onConfirm}>
            Confirmar
          </Button>
        </div>
      )}
    >
      <p id='currency-change-description' className='m-0 text-sm leading-6 text-ft-text-muted dark:text-ft-text-muted-dark'>
        El monto numérico no se convertirá automáticamente a la nueva moneda. ¿Desea continuar?
      </p>
    </ModalView>
  )
}
