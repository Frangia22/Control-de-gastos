import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router-dom'
import Dashboard from './Dashboard'

vi.mock('../hooks/useMovements', () => ({
  useLastMovements: vi.fn(),
  useMonthlyStats: vi.fn()
}))

vi.mock('../hooks/useDashboardPreferences', () => ({
  useDashboardPreferences: vi.fn()
}))

vi.mock('../services/movements', () => ({
  getExpensesByCategory: vi.fn(() => Promise.resolve([]))
}))

vi.mock('../services/intelligence', () => ({
  getProjections: vi.fn(() => Promise.resolve({ projections: [] })),
  getNotifications: vi.fn(() => Promise.resolve([]))
}))

vi.mock('react-apexcharts', () => ({
  default: () => <div data-testid='history-chart'>Historial</div>
}))

vi.mock('../components/ExpenseCategoryChart', () => ({
  ExpenseCategoryChart: () => <div data-testid='category-chart'>Categorías</div>
}))

vi.mock('../components/MonthlyStatsCard', () => ({
  MonthlyStatsCard: () => <div data-testid='monthly-stats'>Estadísticas</div>
}))

vi.mock('../components/NotificationSettings', () => ({
  NotificationSettings: () => <div data-testid='notification-settings'>Ajustes</div>
}))

import { useLastMovements, useMonthlyStats } from '../hooks/useMovements'
import { useDashboardPreferences } from '../hooks/useDashboardPreferences'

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
  refreshDataDash: vi.fn()
}

describe('Dashboard', () => {
  beforeEach(() => {
    vi.mocked(useLastMovements).mockReturnValue(emptyMovements)
    vi.mocked(useMonthlyStats).mockReturnValue({ monthlyStats: null, loading: false })
    vi.mocked(useDashboardPreferences).mockReturnValue({
      showSavingsTotal: false,
      savingsTotalArs: null,
      conversionWarning: '',
      loading: false,
      toggleSavingsTotal: vi.fn(),
      refreshSavingsTotal: vi.fn()
    })
  })

  it('muestra tarjetas de resumen y gráficos', async () => {
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    )
    expect(await screen.findByText('Ingresos')).toBeInTheDocument()
    expect(screen.getByText('Egresos')).toBeInTheDocument()
    expect(screen.getByText('Balance')).toBeInTheDocument()
    expect(screen.getByTestId('history-chart')).toBeInTheDocument()
    expect(screen.getByTestId('category-chart')).toBeInTheDocument()
  })

  it('muestra listas de últimos movimientos', async () => {
    vi.mocked(useLastMovements).mockReturnValue({
      ...emptyMovements,
      lastIncome: [{ id: 1, detail: 'Sueldo', date: '2026-08-01', amount: 1000, 'WayToPay.name': 'Efectivo' }],
      lastExpense: [{ id: 2, detail: 'Super', date: '2026-08-02', amount: 400, 'WayToPay.name': 'Tarjeta', status: 'paid' }]
    })
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    )
    expect(await screen.findAllByText('Ultimos ingresos')).not.toHaveLength(0)
    expect(screen.getAllByText('Ultimos egresos').length).toBeGreaterThan(0)
  })
})
