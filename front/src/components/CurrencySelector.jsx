import { Dropdown } from './Input'

export function CurrencySelector ({
  currencies,
  value,
  onChange,
  label = 'Moneda',
  disabled = false
}) {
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

export function CurrencyChangeConfirm ({
  visible,
  onConfirm,
  onCancel
}) {
  if (!visible) return null

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4'>
      <div className='w-full max-w-md rounded-lg bg-white p-6 shadow-lg dark:bg-slate-900'>
        <h3 className='mb-3 text-lg font-semibold text-slate-900 dark:text-slate-50'>
          Cambiar moneda
        </h3>
        <p className='mb-6 text-sm text-slate-700 dark:text-slate-300'>
          El monto numérico no se convertirá automáticamente a la nueva moneda. ¿Desea continuar?
        </p>
        <div className='flex justify-end gap-3'>
          <button
            type='button'
            onClick={onCancel}
            className='rounded-md border border-slate-300 px-4 py-2 text-sm dark:border-slate-600'
          >
            Cancelar
          </button>
          <button
            type='button'
            onClick={onConfirm}
            className='rounded-md bg-green-600 px-4 py-2 text-sm text-white'
          >
            Confirmar
          </button>
        </div>
      </div>
    </div>
  )
}
