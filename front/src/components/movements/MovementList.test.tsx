import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { axe } from 'vitest-axe'
import { MovementList } from './MovementList'

const row = { id: 1, detail: 'Sueldo', amount: 1500, date: '2026-08-30', wayToPay: 'Efectivo' }

const baseProps = {
  title: 'Ingresos',
  headers: [{ key: 'detail', name: 'Detalle' }],
  dataRow: [row],
  loading: false,
  searchValue: '',
  onSearchChange: vi.fn(),
  rows: 5,
  onRowsChange: vi.fn(),
  totalPages: 1,
  currentPage: 0,
  onPageChange: vi.fn(),
  canEdit: true,
  onEdit: vi.fn(),
  onDelete: vi.fn(),
  mobileIcon: <span />,
  iconBgClass: 'bg-ft-success/20',
  showStatusInDetail: false,
  detailVisible: false,
  detailAmount: '',
  detailLabel: '',
  detailDate: '',
  detailWayToPay: '',
  onViewDetail: vi.fn(),
  onCloseDetail: vi.fn(),
  onDetailEdit: undefined,
  onDetailDelete: undefined
}

const mobileSearch = () => screen.getAllByRole('searchbox', { name: 'Buscar' })

afterEach(cleanup)

describe('MovementList search', () => {
  it('mantiene el MISMO input de búsqueda (y su foco) mientras carga', () => {
    const { rerender } = render(<MovementList {...baseProps} searchValue='su' />)
    const input = mobileSearch().find((el) => el.id === 'movement-search') as HTMLInputElement
    input.focus()
    expect(input).toHaveFocus()

    rerender(<MovementList {...baseProps} searchValue='sue' loading />)

    const after = mobileSearch().find((el) => el.id === 'movement-search') as HTMLInputElement
    expect(after).toBe(input)
    expect(after).toHaveFocus()
  })

  it('muestra un skeleton anunciado solo en el área de resultados mientras carga', () => {
    render(<MovementList {...baseProps} loading />)
    expect(mobileSearch().length).toBeGreaterThan(0)
    expect(screen.getAllByRole('status', { name: /cargando/i }).length).toBeGreaterThan(0)
    expect(screen.queryByText('Sueldo')).not.toBeInTheDocument()
  })

  it('sin resultados de una búsqueda conserva el input y ofrece limpiarla', () => {
    const onSearchChange = vi.fn()
    render(<MovementList {...baseProps} dataRow={[]} searchValue='zzz' onSearchChange={onSearchChange} onClearSearch={onSearchChange} />)

    expect(mobileSearch().length).toBeGreaterThan(0)
    expect(screen.getByText(/sin resultados para/i)).toHaveTextContent('zzz')
    expect(screen.queryByText(/usá el botón de arriba/i)).not.toBeInTheDocument()
    screen.getByRole('button', { name: /limpiar búsqueda/i }).click()
    expect(onSearchChange).toHaveBeenCalled()
  })

  it('al borrar la búsqueda con resultados vacíos todavía en pantalla no desmonta el input', () => {
    const { rerender } = render(<MovementList {...baseProps} dataRow={[]} searchValue='zzz' />)
    const input = mobileSearch().find((el) => el.id === 'movement-search') as HTMLInputElement
    input.focus()

    rerender(<MovementList {...baseProps} dataRow={[]} searchValue='' />)

    const after = mobileSearch().find((el) => el.id === 'movement-search') as HTMLInputElement
    expect(after).toBe(input)
    expect(after).toHaveFocus()
  })

  it('sin datos y sin búsqueda muestra el estado vacío inicial', () => {
    render(<MovementList {...baseProps} dataRow={[]} />)
    expect(screen.getByText(/no hay ingresos registrados/i)).toBeInTheDocument()
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
  })

  it('el detalle de la operación muestra el monto con formato de moneda', () => {
    render(<MovementList {...baseProps} detailVisible detailAmount={29118} detailLabel='Supermercado' detailDate='2026-08-15' detailWayToPay='Pago QR' />)
    const dialog = screen.getByRole('dialog', { name: 'Operación' })
    expect(dialog).toHaveTextContent(/\$\s?29\.118,00/)
  })

  it('anuncia la cantidad de resultados en una región viva', () => {
    render(<MovementList {...baseProps} />)
    const live = screen.getByRole('status', { name: /resultados/i })
    expect(within(live).getByText(/1 movimiento/i)).toBeInTheDocument()
  })

  it('no tiene violaciones axe', async () => {
    const { container } = render(<MovementList {...baseProps} />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
