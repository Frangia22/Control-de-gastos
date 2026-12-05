import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { axe } from 'vitest-axe'
import { MovementList } from './MovementList'

const row = { id: 1, detail: 'Sueldo', amount: 1500, date: '2026-08-30', 'WayToPay.name': 'Efectivo', currencyCode: 'ARS' }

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
  movementType: 'income' as const,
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

describe('MovementList ledger', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 7, 30, 12))
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  const rows = [
    { id: 1, detail: 'Supermercado', amount: 29118, date: '2026-08-30', 'WayToPay.name': 'Pago QR', currencyCode: 'ARS', status: 'Pendiente' },
    { id: 2, detail: 'Alquiler', amount: 500, date: '2026-08-29', 'WayToPay.name': 'Transferencia', currencyCode: 'USD', status: 'Pagado' },
    { id: 3, detail: 'Cafe', amount: 3500, date: '2026-08-29', 'WayToPay.name': 'Efectivo', currencyCode: 'ARS', status: 'No pagado' }
  ]
  const mobile = () => document.querySelector('.lg\\:hidden') as HTMLElement

  it('agrupa por día con encabezados Hoy y Ayer', () => {
    render(<MovementList {...baseProps} movementType='expense' dataRow={rows} />)
    const headings = within(mobile()).getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    expect(headings).toEqual(['Hoy', 'Ayer'])
  })

  it('muestra los egresos con signo − y los ingresos con signo +', () => {
    const { unmount } = render(<MovementList {...baseProps} movementType='expense' dataRow={rows} />)
    expect(within(mobile()).getByText(/^−\$\s?29\.118,00$/)).toBeInTheDocument()
    unmount()
    render(<MovementList {...baseProps} movementType='income' dataRow={[rows[0]]} />)
    expect(within(mobile()).getByText(/^\+\$\s?29\.118,00$/)).toBeInTheDocument()
  })

  it('respeta la moneda de cada fila (no asume pesos)', () => {
    render(<MovementList {...baseProps} movementType='expense' dataRow={rows} />)
    expect(within(mobile()).getByText(/^−US\$\s?500,00$/)).toBeInTheDocument()
  })

  it('en egresos muestra el estado con texto y el medio de pago', () => {
    render(<MovementList {...baseProps} movementType='expense' showStatusInDetail dataRow={rows} />)
    expect(within(mobile()).getByText('Pendiente')).toBeInTheDocument()
    expect(within(mobile()).getByText('Pagado')).toBeInTheDocument()
    expect(within(mobile()).getByText('No pagado')).toBeInTheDocument()
    expect(within(mobile()).getByText('Pago QR')).toBeInTheDocument()
  })

  it('resalta la fila recién guardada con texto para lectores de pantalla', () => {
    render(<MovementList {...baseProps} movementType='expense' dataRow={rows} highlightedIds={[2]} />)
    const rowButton = within(mobile()).getByRole('button', { name: /Alquiler/ })
    expect(rowButton).toHaveAttribute('data-highlighted', 'true')
    expect(rowButton).toHaveTextContent('Recién guardado')
    expect(within(mobile()).getByRole('button', { name: /Cafe/ })).not.toHaveAttribute('data-highlighted')
  })

  it('el detalle muestra el error de eliminación dentro del diálogo', () => {
    render(<MovementList {...baseProps} movementType='expense' dataRow={rows} detailVisible dialogError='No se pudo eliminar el movimiento: boom' />)
    expect(within(screen.getByRole('dialog', { name: 'Operación' })).getByRole('alert')).toHaveTextContent('No se pudo eliminar el movimiento: boom')
  })

  it('en ingresos no inventa un estado', () => {
    render(<MovementList {...baseProps} movementType='income' dataRow={[{ ...rows[0], status: undefined }]} />)
    expect(within(mobile()).queryByText(/pendiente|pagado/i)).not.toBeInTheDocument()
  })
})

describe('MovementList detail and delete confirmation', () => {
  const detailProps = {
    ...baseProps,
    movementType: 'expense' as const,
    showStatusInDetail: true,
    detailVisible: true,
    detailAmount: 29118,
    detailCurrency: 'ARS',
    detailLabel: 'Supermercado',
    detailDate: '2026-08-15',
    detailWayToPay: 'Pago QR',
    detailStatus: 'Pendiente',
    dataRow: [{ id: 7, detail: 'Supermercado', amount: 29118, date: '2026-08-15', 'WayToPay.name': 'Pago QR', currencyCode: 'ARS', status: 'Pendiente' }]
  }
  const norm = (value: string | null) => (value ?? '').replace(/\u00a0/g, ' ')

  it('el detalle muestra el monto como cifra principal con signo y moneda', () => {
    render(<MovementList {...detailProps} />)
    const dialog = screen.getByRole('dialog', { name: 'Operación' })
    expect(norm(within(dialog).getByTestId('detail-amount').textContent)).toBe('−$ 29.118,00')
    expect(dialog).toHaveTextContent('Supermercado')
    expect(dialog).toHaveTextContent('15/08/2026')
    expect(dialog).not.toHaveTextContent('2026-08-15')
    expect(dialog).toHaveTextContent('Pago QR')
    expect(dialog).toHaveTextContent('Pendiente')
  })

  it('Editar es la acción primaria y Eliminar queda separado en el footer', () => {
    const onDetailEdit = vi.fn()
    render(<MovementList {...detailProps} onDetailEdit={onDetailEdit} onDetailDelete={vi.fn()} />)
    const dialog = screen.getByRole('dialog', { name: 'Operación' })
    const footer = dialog.querySelector('[data-modal-footer]') as HTMLElement
    fireEvent.click(within(footer).getByRole('button', { name: 'Editar' }))
    expect(onDetailEdit).toHaveBeenCalledTimes(1)
    expect(within(footer).getByRole('button', { name: 'Eliminar' })).toBeInTheDocument()
  })

  it('Eliminar no borra: pide confirmación nombrando el movimiento y su monto', () => {
    const onDetailDelete = vi.fn()
    render(<MovementList {...detailProps} onDetailEdit={vi.fn()} onDetailDelete={onDetailDelete} />)
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Operación' })).getByRole('button', { name: 'Eliminar' }))

    expect(onDetailDelete).not.toHaveBeenCalled()
    const confirm = screen.getByRole('dialog', { name: 'Eliminar movimiento' })
    expect(norm(confirm.textContent)).toContain('¿Eliminar «Supermercado» por $ 29.118,00? No se puede deshacer.')
  })

  it('el foco inicial de la confirmación cae en la acción segura (Cancelar)', () => {
    render(<MovementList {...detailProps} onDetailEdit={vi.fn()} onDetailDelete={vi.fn()} />)
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Operación' })).getByRole('button', { name: 'Eliminar' }))
    expect(document.activeElement).toBe(within(screen.getByRole('dialog', { name: 'Eliminar movimiento' })).getByRole('button', { name: 'Cancelar' }))
  })

  it('confirmar ejecuta la eliminación una sola vez; cancelar no la ejecuta', () => {
    const onDetailDelete = vi.fn()
    render(<MovementList {...detailProps} onDetailEdit={vi.fn()} onDetailDelete={onDetailDelete} />)
    const openConfirm = () => fireEvent.click(within(screen.getByRole('dialog', { name: 'Operación' })).getByRole('button', { name: 'Eliminar' }))

    openConfirm()
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Eliminar movimiento' })).getByRole('button', { name: 'Cancelar' }))
    expect(onDetailDelete).not.toHaveBeenCalled()

    openConfirm()
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Eliminar movimiento' })).getByRole('button', { name: 'Eliminar' }))
    expect(onDetailDelete).toHaveBeenCalledTimes(1)
  })

  it('en la tabla de desktop eliminar también pide confirmación y los iconos tienen nombre', async () => {
    const onDelete = vi.fn()
    render(<MovementList {...detailProps} detailVisible={false} onDelete={onDelete} headers={[{ key: 'detail', name: 'Detalles' }]} />)
    const table = document.querySelector('.hidden.lg\\:block') as HTMLElement
    fireEvent.click(await within(table).findByRole('button', { name: 'Eliminar' }))

    expect(onDelete).not.toHaveBeenCalled()
    const confirm = screen.getByRole('dialog', { name: 'Eliminar movimiento' })
    fireEvent.click(within(confirm).getByRole('button', { name: 'Eliminar' }))
    expect(onDelete).toHaveBeenCalledWith(7)
  })
})

