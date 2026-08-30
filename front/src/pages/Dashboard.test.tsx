import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { axe } from 'vitest-axe'
import { MemoryRouter } from 'react-router-dom'
import Dashboard from './Dashboard'

vi.mock('../hooks/useMovements', () => ({
  useLastMovements: vi.fn()
}))

vi.mock('../services/movements', () => ({
  getExpensesByCategory: vi.fn(() => Promise.resolve([]))
}))

vi.mock('../storage/uiPreferences', () => ({
  getStoredUserId: () => 42
}))

vi.mock('../components/dashboard/DashboardCharts', () => ({
  DashboardCharts: () => <div data-testid='dashboard-charts'>Gráficos</div>
}))

import { useLastMovements } from '../hooks/useMovements'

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
  loading: false,
  error: '',
  refreshDataDash: vi.fn()
}

describe('Dashboard', () => {
  beforeEach(() => {
    vi.mocked(useLastMovements).mockReturnValue(emptyMovements)
  })

  it('muestra empty state cuando no hay movimientos', async () => {
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    )
    expect(await screen.findByText(/Todavía no hay movimientos este mes/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Registrar gasto/i })).toHaveAttribute('href', '/expense')
  })

  it('muestra resumen mensual con datos', async () => {
    vi.mocked(useLastMovements).mockReturnValue({
      ...emptyMovements,
      incomeTotal: 1000,
      expenseTotal: 400,
      balance: 600,
      lastIncome: [{ id: 1, detail: 'Sueldo', date: '2026-08-01', amount: 1000, 'WayToPay.name': 'Efectivo' }],
      lastExpense: [{ id: 2, detail: 'Super', date: '2026-08-02', amount: 400, 'WayToPay.name': 'Tarjeta' }]
    })
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    )
    expect(await screen.findByRole('heading', { name: /Resumen/i })).toBeInTheDocument()
    expect(screen.getByTestId('dashboard-charts')).toBeInTheDocument()
    expect(screen.getByText('Últimos ingresos')).toBeInTheDocument()
  })

  it('no tiene violaciones axe serious o critical en empty state', async () => {
    const { container } = render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    )
    await screen.findByText(/Todavía no hay movimientos este mes/i)
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})
