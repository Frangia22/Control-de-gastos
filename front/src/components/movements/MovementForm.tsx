import { Modal } from '../Modal'
import { Calendar, Dropdown, InputText } from '../Input'
import { CurrencySelector } from '../CurrencySelector'
import { Button } from '../ui/Button'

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
  isValid
}: MovementFormProps) {
  return (
    <Modal
      header={isEdit ? `Editar ${movementLabel}` : `Agregar ${movementLabel}`}
      onClick={onClose}
      className={visible ? 'fixed inset-0 z-40 overflow-y-auto bg-slate-950/50' : 'hidden'}
    >
      <div className='mx-auto mb-20 mt-4 w-full max-w-xl md:mb-0'>
        <form className='space-y-4 py-2' onSubmit={onSubmit} noValidate>
          <InputText type='number' label='Monto' placeholder='1000' error={errors.amount} onChange={onAmountChange} value={amount} inputId='amount' />
          <CurrencySelector currencies={currencies} value={currencyCode} onChange={onCurrencyChange} />
          <Dropdown options={categories} error={errors.category} value={category} onChange={onCategoryChange} name='category' optionLabel='Categoría' />
          <InputText label='Detalles' placeholder='Descripción' error={errors.detail} inputId='detail' value={detail} onChange={onDetailChange} />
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

          <div className='flex justify-end border-t border-ft-border pt-4 dark:border-ft-border-dark'>
            <Button type='submit' disabled={!isValid} className='w-full sm:w-auto'>
            {isEdit ? `Guardar ${movementLabel}` : `Agregar ${movementLabel}`}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  )
}
