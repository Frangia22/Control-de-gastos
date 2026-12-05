import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MovementForm } from './MovementForm'

const baseProps = {
  visible: true,
  isEdit: false,
  movementLabel: 'ingreso',
  amount: '',
  detail: '',
  date: '2026-08-30',
  waytopay: '',
  status: 'Pagado',
  reference: '',
  category: '',
  showStatus: false,
  showMoreOptions: false,
  errors: { amount: 'Monto es requerido', detail: '', date: '', waytopay: '', status: '', reference: '', category: '' },
  categories: [{ id: 1, name: 'Sueldo', type: 'income' }],
  payments: [{ id: 1, name: 'Efectivo' }],
  currencies: [{ code: 'ARS', name: 'Peso argentino' }],
  currencyCode: 'ARS',
  onAmountChange: vi.fn(),
  onDetailChange: vi.fn(),
  onDateChange: vi.fn(),
  onWayToPayChange: vi.fn(),
  onStatusChange: vi.fn(),
  onReferenceChange: vi.fn(),
  onCategoryChange: vi.fn(),
  onCurrencyChange: vi.fn(),
  onToggleMoreOptions: vi.fn(),
  onClose: vi.fn(),
  onSubmit: vi.fn((event) => event.preventDefault()),
  isValid: false
}

afterEach(cleanup)

describe('MovementForm', () => {
  it('muestra errores por campo sin borrar datos ingresados', () => {
    render(
      <MovementForm
        {...baseProps}
        amount='100'
        detail='Sueldo agosto'
      />
    )
    expect(screen.getByText(/Monto es requerido/i)).toBeInTheDocument()
    expect(screen.getByDisplayValue('100')).toBeInTheDocument()
    expect(screen.getByDisplayValue('Sueldo agosto')).toBeInTheDocument()
  })

  it('incluye estado cuando showStatus es true', () => {
    render(<MovementForm {...baseProps} showStatus movementLabel='egreso' />)
    expect(screen.getByLabelText(/Estado/i)).toBeInTheDocument()
  })

  it('el botón de guardar vive en el footer del modal y envía el formulario', () => {
    const onSubmit = vi.fn((event) => event.preventDefault())
    render(<MovementForm {...baseProps} isValid onSubmit={onSubmit} />)
    const submit = document.querySelector('[data-modal-footer] button') as HTMLButtonElement

    expect(submit).toHaveTextContent('Agregar ingreso')
    expect(submit).toHaveAttribute('form', 'movement-form')
    fireEvent.click(submit)
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })
})
