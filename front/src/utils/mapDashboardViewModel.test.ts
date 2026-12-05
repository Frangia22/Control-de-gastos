import { describe, expect, it } from 'vitest'
import { mapDashboardViewModel } from './mapDashboardViewModel'

describe('mapDashboardViewModel', () => {
  it('marca isEmpty cuando no hay movimientos ni totales', () => {
    const vm = mapDashboardViewModel({
      tenantId: 42,
      incomeTotal: 0,
      expenseTotal: 0,
      balance: 0,
      incomePercentage: 0,
      expensePercentage: 0,
      lastIncome: [],
      lastExpense: [],
      expensesByCategory: []
    })
    expect(vm.isEmpty).toBe(true)
    expect(vm.emptyState?.primaryAction.path).toBe('/expense')
  })

  it('trata la respuesta vacía de la API como una lista', () => {
    const vm = mapDashboardViewModel({
      tenantId: 1,
      incomeTotal: 1000,
      expenseTotal: 0,
      balance: 1000,
      incomePercentage: 0,
      expensePercentage: 0,
      lastIncome: [{ id: 1, detail: 'Sueldo', date: '2026-08-01', amount: 1000, 'WayToPay.name': 'Efectivo' }],
      lastExpense: { message: 'there are no movements', dataRow: [] },
      expensesByCategory: []
    })
    expect(vm.isEmpty).toBe(false)
    expect(vm.recentMovements.incomes[0].detail).toBe('Sueldo')
    expect(vm.recentMovements.expenses).toEqual([])
  })

  it('mapea movimientos recientes', () => {
    const vm = mapDashboardViewModel({
      tenantId: 1,
      incomeTotal: 100,
      expenseTotal: 50,
      balance: 50,
      incomePercentage: 10,
      expensePercentage: -5,
      lastIncome: [{ id: 1, detail: 'Sueldo', date: '2026-08-01', amount: 100, 'WayToPay.name': 'Efectivo' }],
      lastExpense: [],
      expensesByCategory: [{ category: 'Comida', amount: 50 }]
    })
    expect(vm.isEmpty).toBe(false)
    expect(vm.recentMovements.incomes[0].detail).toBe('Sueldo')
    expect(vm.expensesByCategory[0].percent).toBe(100)
  })

  it('entiende el texto de estado que guarda la web', () => {
    const vm = mapDashboardViewModel({
      tenantId: 1,
      incomeTotal: 100,
      expenseTotal: 50,
      balance: 50,
      incomePercentage: 0,
      expensePercentage: 0,
      lastIncome: [],
      lastExpense: [
        { id: 2, detail: 'Alquiler', date: '2026-09-01', amount: 50, status: 'Pendiente' },
        { id: 3, detail: 'Luz', date: '2026-09-02', amount: 10, status: 'Pagado' },
        { id: 4, detail: 'Gas', date: '2026-09-03', amount: 10, status: 'No pagado' }
      ],
      expensesByCategory: []
    })

    expect(vm.recentMovements.expenses.map((item) => item.status)).toEqual([false, true, false])
  })

  it('conserva el booleano status de un egreso pendiente', () => {
    const vm = mapDashboardViewModel({
      tenantId: 1,
      incomeTotal: 100,
      expenseTotal: 50,
      balance: 50,
      incomePercentage: 0,
      expensePercentage: 0,
      lastIncome: [],
      lastExpense: [
        { id: 2, detail: 'Alquiler', date: '2026-09-01', amount: 50, status: false },
        { id: 3, detail: 'Luz', date: '2026-09-02', amount: 10, status: true }
      ],
      expensesByCategory: []
    })

    expect(vm.recentMovements.expenses.map((item) => item.status)).toEqual([false, true])
  })
})
