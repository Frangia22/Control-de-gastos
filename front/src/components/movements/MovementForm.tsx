import { Modal } from '../Modal'
import { Calendar, Dropdown, InputText } from '../Input'
import { CurrencySelector } from '../CurrencySelector'
import { Button } from '../ui/Button'
import { formatMoney } from '../../helpers/movementFormat'

export interface MovementFormErrors {
  amount: string
  detail: string
  date: string
  waytopay: string
  status: string
  reference: string
  category: string
}

interface MovementFormProps {
  visible: boolean
  isEdit: boolean
  movementLabel: string
  amount: string
  detail: string
  date: string
  waytopay: string | number
  status: string
  reference: string
  category: string | number
  showStatus: boolean
  showMoreOptions: boolean
  errors: MovementFormErrors
  categories: Array<{ id: number; name: string; type?: string }>
  payments: Array<{ id: number; name: string }>
  currencies: Array<{ code: string; name: string }>
  currencyCode: string
  onAmountChange: (event: React.ChangeEvent<HTMLInputElement>) => void
  onDetailChange: (event: React.ChangeEvent<HTMLInputElement>) => void
  onDateChange: (event: React.ChangeEvent<HTMLInputElement>) => void
  onWayToPayChange: (event: React.ChangeEvent<HTMLSelectElement>) => void
  onStatusChange: (event: React.ChangeEvent<HTMLSelectElement>) => void
  onReferenceChange: (event: React.ChangeEvent<HTMLInputElement>) => void
  onCategoryChange: (event: React.ChangeEvent<HTMLSelectElement>) => void
  onCurrencyChange: (event: React.ChangeEvent<HTMLSelectElement>) => void
  onToggleMoreOptions: () => void
  onClose: () => void
  onSubmit: (event: React.FormEvent) => void
  isValid: boolean
  submitError?: string
}

export function MovementForm ({
  visible,
  isEdit,
  movementLabel,
  amount,
  detail,
  date,
  waytopay,
  status,
  reference,
  category,
  showStatus,
  showMoreOptions,
  errors,
  categories,
  payments,
  currencies,
  currencyCode,
  onAmountChange,
  onDetailChange,
  onDateChange,
  onWayToPayChange,
  onStatusChange,
  onReferenceChange,
  onCategoryChange,
  onCurrencyChange,
  onToggleMoreOptions,
  onClose,
  onSubmit,
  isValid,
  submitError
}: MovementFormProps) {
  const baseLabel = isEdit ? `Guardar ${movementLabel}` : `Agregar ${movementLabel}`
  const numericAmount = Number(amount)
  const submitLabel = amount !== '' && Number.isFinite(numericAmount) && numericAmount > 0
    ? `${baseLabel} · ${formatMoney(numericAmount, currencyCode)}`
    : baseLabel

  return (
    <Modal
      header={isEdit ? `Editar ${movementLabel}` : `Agregar ${movementLabel}`}
      onClick={onClose}
      open={visible}
      footer={(
        <div className='space-y-3'>
          {submitError && (
            <p role='alert' className='m-0 rounded-ft-lg border border-ft-danger/30 bg-ft-danger/10 px-3 py-2 text-sm text-ft-text dark:text-ft-text-dark'>
              {submitError}
            </p>
          )}
          <Button type='submit' form='movement-form' disabled={!isValid} className='w-full sm:ml-auto sm:flex sm:w-auto'>
            {submitLabel}
          </Button>
        </div>
      )}
    >
      <div className='mx-auto w-full max-w-xl'>
        <form id='movement-form' className='space-y-4' onSubmit={onSubmit} noValidate>
          <InputText
            type='number'
            label='Monto'
            placeholder='0'
            error={errors.amount}
            onChange={onAmountChange}
            value={amount}
            inputId='amount'
            inputMode='decimal'
            enterKeyHint='next'
            autoComplete='off'
            inputClassName='!min-h-[3.5rem] !text-2xl font-semibold tabular-nums'
          />
          <CurrencySelector currencies={currencies} value={currencyCode} onChange={onCurrencyChange} />
          <Dropdown options={categories} error={errors.category} value={category} onChange={onCategoryChange} name='category' optionLabel='Categoría' />
          <InputText label='Detalles' placeholder='Descripción' error={errors.detail} inputId='detail' value={detail} onChange={onDetailChange} enterKeyHint='done' autoComplete='off' />
          <Calendar label='Fecha' value={date} error={errors.date} onChange={onDateChange} name='date' placeholder='21-02-2024' />
          <Dropdown options={payments} error={errors.waytopay} value={waytopay} onChange={onWayToPayChange} name='wayToPay' optionLabel='Forma de pago' />
          {showStatus && (
            <Dropdown
              options={[
                { id: 'Pagado', name: 'Pagado' },
                { id: 'Pendiente', name: 'Pendiente' },
                { id: 'No pagado', name: 'No pagado' }
              ]}
              error={errors.status}
              value={status}
              onChange={onStatusChange}
              name='status'
              optionLabel='Estado'
            />
          )}

          <Button type='button' variant='ghost' className='px-0 text-ft-primary dark:text-ft-primary-dark' onClick={onToggleMoreOptions}>
            {showMoreOptions ? 'Ocultar opciones adicionales' : 'Mostrar opciones adicionales'}
          </Button>

          {showMoreOptions && (
            <InputText label='Referencia' placeholder='Referencia opcional' inputId='reference' value={reference} onChange={onReferenceChange} maxLength={255} />
          )}
        </form>
      </div>
    </Modal>
  )
}
