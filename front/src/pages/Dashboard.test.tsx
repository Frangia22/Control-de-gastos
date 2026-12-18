import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router-dom'
import { axe } from 'vitest-axe'
import Dashboard from './Dashboard'

vi.mock('../hooks/useMovements', () => ({
  useLastMovements: vi.fn()
}))

vi.mock('../hooks/useDashboardPreferences', () => ({
  useDashboardPreferences: vi.fn()
}))

vi.mock('../hooks/usePendingExpenses', () => ({
  usePendingExpenses: vi.fn()
}))

vi.mock('../services/movements', () => ({
  getExpensesByCategory: vi.fn(() => Promise.resolve([]))
}))

vi.mock('react-apexcharts', () => ({
  default: () => <div data-testid='history-chart'>Historial</div>
}))

vi.mock('../components/ExpenseCategoryChart', () => ({
  ExpenseCategoryChart: () => <div data-testid='category-chart'>Categorías</div>
}))

import { useLastMovements } from '../hooks/useMovements'
import { useDashboardPreferences } from '../hooks/useDashboardPreferences'
import { usePendingExpenses } from '../hooks/usePendingExpenses'
import { getExpensesByCategory } from '../services/movements'

const emptyMovements = {
  lastIncome: [],
  lastExpense: [],
  incomeTotal: 0,
  expenseTotal: 0,
  balance: 0,
  movementsHistory: [],
  incomePercentage: 0,
  expensePercentage: 0,
  balancePercentage: 0,
  conversionWarning: '',
  refreshDataDash: vi.fn(),
  ready: true
}

// The hook is plain JS, so TypeScript infers `never[]` for its lists.
function mockMovements (value: Record<string, unknown>) {
  vi.mocked(useLastMovements).mockReturnValue(value as unknown as ReturnType<typeof useLastMovements>)
}

const hiddenSavings = {
  showSavingsTotal: false,
  savingsTotalArs: null,
  conversionWarning: '',
  loading: false,
  toggleSavingsTotal: vi.fn(),
  refreshSavingsTotal: vi.fn()
}

const settledPending = {
  loading: false,
  error: null,
  data: {
    items: [],
    summary: {
      count: 0,
      totalArs: 0,
      oldestDate: null,
      overdueCount: 0,
      conversionStatus: 'ok' as const
    }
  },
  retry: vi.fn()
}

describe('Dashboard', () => {
  afterEach(() => {
    cleanup()
  })

  beforeEach(() => {
    mockMovements(emptyMovements)
    vi.mocked(useDashboardPreferences).mockReturnValue(hiddenSavings)
    vi.mocked(getExpensesByCategory).mockResolvedValue([])
    vi.mocked(usePendingExpenses).mockReturnValue(settledPending)
  })

  it('muestra el resumen y un acceso a cada vista', async () => {
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    )

    expect(await screen.findByRole('link', { name: /Ingresos/ })).toHaveAttribute('href', '/income')
    expect(screen.getByRole('link', { name: /Egresos/ })).toHaveAttribute('href', '/expense')
    expect(screen.getByRole('link', { name: /Ahorros/ })).toHaveAttribute('href', '/savings')
    expect(screen.getByRole('heading', { name: 'Balance' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Ingresos/ }).querySelector('article')).toBeNull()
    expect(screen.queryByRole('link', { name: /Balance/ })).not.toBeInTheDocument()
    expect(screen.queryByText('Proyecciones a 3 meses')).not.toBeInTheDocument()
    expect(screen.queryByText('Notificaciones inteligentes')).not.toBeInTheDocument()
    expect(screen.queryByText(/Total ahorrado en el dashboard/)).not.toBeInTheDocument()
    expect(screen.queryByTestId('history-chart')).not.toBeInTheDocument()
    expect(screen.queryByTestId('monthly-stats')).not.toBeInTheDocument()
  })

  it('aclara que un mes en cero no es la lista de movimientos', async () => {
    mockMovements({
      ...emptyMovements,
      lastIncome: [{ id: 1, detail: 'Salario', date: '2026-08-01', amount: 2200, currencyCode: 'USD', 'WayToPay.name': 'Débito' }]
    })

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    )

    expect(await screen.findByText('Abajo están los últimos movimientos registrados. Cada uno muestra su fecha, aunque no sea de este mes.')).toBeInTheDocument()
    expect(screen.getByText('Salario').closest('li')?.querySelector('time')).toHaveAttribute('datetime', '2026-08-01')
    expect(screen.queryByText('Todavía no hay movimientos este mes')).not.toBeInTheDocument()
    expect(screen.getByText('Salario')).toBeInTheDocument()
  })

  it('sin movimientos muestra el estado vacío y no el gráfico', async () => {
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    )

    expect(await screen.findByText('Todavía no hay movimientos este mes')).toBeInTheDocument()
    expect(screen.queryByTestId('category-chart')).not.toBeInTheDocument()
  })

  it('con movimientos muestra el gráfico de categorías y el acceso al listado', async () => {
    mockMovements({
      ...emptyMovements,
      incomeTotal: 1000,
      lastIncome: [{ id: 1, detail: 'Sueldo', date: '2026-08-01', amount: 1000, 'WayToPay.name': 'Efectivo' }],
      lastExpense: [{ id: 2, detail: 'Super', date: '2026-08-02', amount: 400, 'WayToPay.name': 'Tarjeta', status: 'Pagado' }]
    })
    vi.mocked(getExpensesByCategory).mockResolvedValue([{ category: 'Comida', amount: 400 }])

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    )

    expect(await screen.findByText('Sueldo')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Ocultar totales' }))
    expect(screen.getByRole('link', { name: /Ingresos/ })).toHaveTextContent('Total oculto')
    expect(screen.getByText('Super').closest('li')).toHaveTextContent('400')
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar totales' }))
    expect(screen.getByText('Super')).toBeInTheDocument()
    expect(screen.getByText('Super').closest('ul')).toBe(screen.getByText('Sueldo').closest('ul'))
    expect(screen.getByRole('link', { name: 'Ver ingresos' })).toHaveAttribute('href', '/income')
    expect(screen.getByRole('link', { name: 'Ver egresos' })).toHaveAttribute('href', '/expense')
    expect(await screen.findByTestId('category-chart')).toBeInTheDocument()
    expect(screen.queryByText('Todavía no hay movimientos este mes')).not.toBeInTheDocument()
  })

  it('si fallan las categorías lo avisa con un reintento en lugar de callar', async () => {
    mockMovements({
      ...emptyMovements,
      incomeTotal: 1000,
      lastIncome: [{ id: 1, detail: 'Sueldo', date: '2026-08-01', amount: 1000, 'WayToPay.name': 'Efectivo' }],
      lastExpense: []
    })
    vi.mocked(getExpensesByCategory).mockRejectedValueOnce(new Error('boom'))

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    )

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudieron cargar los gastos por categoría.')
    vi.mocked(getExpensesByCategory).mockResolvedValueOnce([{ category: 'Comida', amount: 400 }])
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByTestId('category-chart')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('muestra el balance sin esperar a Por pagar y lo ubica antes de la grilla', () => {
    mockMovements({
      ...emptyMovements,
      incomeTotal: 1000,
      expenseTotal: 200,
      balance: 800
    })
    vi.mocked(usePendingExpenses).mockReturnValue({
      loading: true,
      error: null,
      data: null,
      retry: vi.fn()
    })

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    )

    const balance = screen.getByRole('heading', { name: 'Balance' })
    const pending = screen.getByRole('heading', { name: 'Por pagar' })
    const income = screen.getByRole('link', { name: /Ingresos/ })
    expect(screen.getByText('Cargando pendientes')).toBeInTheDocument()
    expect(screen.queryByText('Cargando resumen')).not.toBeInTheDocument()
    expect(balance.compareDocumentPosition(pending) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(pending.compareDocumentPosition(income) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(pending.closest('section')).toHaveClass('min-h-32')
  })

  it('el título es el resumen del mes y el delta se lee sin el color', () => {
    mockMovements({
      ...emptyMovements,
      incomeTotal: 1000,
      expenseTotal: 800,
      balance: 200,
      incomePercentage: 12.5,
      expensePercentage: -4.2
    })

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    )

    expect(screen.getByRole('heading', { level: 1, name: 'Resumen de Diciembre 2026' })).toBeInTheDocument()
    const title = screen.getByRole('heading', { level: 1, name: 'Resumen de Diciembre 2026' })
    expect(title.className).toContain('text-2xl')
    expect(title.className).toContain('font-semibold')
    expect(title.className).not.toContain('text-sm')
    expect(screen.getByRole('heading', { level: 2, name: 'Balance' })).toBeInTheDocument()
    const levels = screen.getAllByRole('heading').map((heading) => Number(heading.tagName.slice(1)))
    levels.forEach((level, index) => {
      const previous = index === 0 ? 0 : levels[index - 1]
      expect(level - previous).toBeLessThanOrEqual(1)
    })
    expect(screen.getByText(/subió 12\.5%/)).toBeInTheDocument()
    expect(screen.getByText(/bajó 4\.2%/)).toBeInTheDocument()
  })
})

describe('Dashboard accesibilidad', () => {
  beforeEach(() => {
    vi.mocked(useDashboardPreferences).mockReturnValue(hiddenSavings)
    vi.mocked(getExpensesByCategory).mockResolvedValue([{ category: 'Comida', amount: 400 }])
    mockMovements({
      ...emptyMovements,
      incomeTotal: 1000,
      expenseTotal: 400,
      balance: 600,
      lastIncome: [{ id: 1, detail: 'Sueldo', date: '2026-08-01', amount: 1000, 'WayToPay.name': 'Efectivo' }],
      lastExpense: [{ id: 2, detail: 'Super', date: '2026-08-02', amount: 400, 'WayToPay.name': 'Tarjeta', status: 'Pendiente' }]
    })
  })

  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('con pendientes no tiene violaciones axe serious o critical', async () => {
    vi.mocked(usePendingExpenses).mockReturnValue({
      ...settledPending,
      data: {
        items: [{ id: 9, date: '2026-10-12', detail: 'Alquiler de un departamento con un nombre muy largo para probar el wrap', amount: 80000, currencyCode: 'ARS', status: false }],
        summary: { count: 1, totalArs: 80000, oldestDate: '2026-10-12', overdueCount: 1, conversionStatus: 'ok' as const }
      }
    })
    const { container } = render(<MemoryRouter><Dashboard /></MemoryRouter>)
    await screen.findByText(/Alquiler de un departamento/)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('con error al cargar pendientes no tiene violaciones axe', async () => {
    vi.mocked(usePendingExpenses).mockReturnValue({
      ...settledPending,
      data: null,
      error: new Error('No pudimos cargar tus pendientes')
    })
    const { container } = render(<MemoryRouter><Dashboard /></MemoryRouter>)
    await screen.findByRole('alert')
    expect(await axe(container)).toHaveNoViolations()
  })
})
