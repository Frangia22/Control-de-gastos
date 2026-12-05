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

  it('el botón confirma qué hace e incluye el monto formateado en la moneda elegida', () => {
    const { rerender } = render(<MovementForm {...baseProps} movementLabel='egreso' amount='1000' isValid />)
    const footerButton = () => document.querySelector('[data-modal-footer] button') as HTMLButtonElement
    expect(footerButton().textContent?.replace(/\u00a0/g, ' ')).toBe('Agregar egreso · $ 1.000,00')

    rerender(<MovementForm {...baseProps} movementLabel='egreso' amount='1000' currencyCode='USD' isEdit isValid />)
    expect(footerButton().textContent?.replace(/\u00a0/g, ' ')).toBe('Guardar egreso · US$ 1.000,00')
  })

  it('sin un monto válido el botón no muestra cifras', () => {
    render(<MovementForm {...baseProps} movementLabel='egreso' amount='' />)
    expect((document.querySelector('[data-modal-footer] button') as HTMLButtonElement).textContent).toBe('Agregar egreso')
  })

  it('el monto es el primer campo, con teclado numérico decimal', () => {
    render(<MovementForm {...baseProps} />)
    const form = document.getElementById('movement-form') as HTMLFormElement
    const first = form.querySelector('input, select') as HTMLInputElement
    expect(first.id).toBe('amount')
    expect(first).toHaveAttribute('inputmode', 'decimal')
    expect(first).toHaveAttribute('autocomplete', 'off')
  })

  it('muestra el error de guardado dentro del formulario, anunciado', () => {
    render(<MovementForm {...baseProps} submitError='No se pudo guardar el movimiento: boom' />)
    expect(screen.getByRole('alert')).toHaveTextContent('No se pudo guardar el movimiento: boom')
  })
})

