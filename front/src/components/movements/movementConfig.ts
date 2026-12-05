export type MovementType = 'income' | 'expense'

export interface MovementHeader {
  key: string
  name: string
}

export interface MovementPageConfig {
  movementTypeId: 1 | 2
  title: string
  singular: string
  totalAmountLabel: string
  totalQuantityLabel: string
  categoryFilter: 'income' | 'expense'
  headers: MovementHeader[]
  showStatus: boolean
}

export const movementPageConfig: Record<MovementType, MovementPageConfig> = {
  income: {
    movementTypeId: 1,
    title: 'Ingresos',
    singular: 'ingreso',
    totalAmountLabel: 'Total en pesos',
    totalQuantityLabel: 'Total ingresos',
    categoryFilter: 'income',
    headers: [
      { key: 'detail', name: 'Detalles' },
      { key: 'date', name: 'Fecha' },
      { key: 'amount', name: 'Monto' },
      { key: 'currencyCode', name: 'Moneda' },
      { key: 'WayToPay.name', name: 'Forma de pago' }
    ],
    showStatus: false
  },
  expense: {
    movementTypeId: 2,
    title: 'Egresos',
    singular: 'egreso',
    totalAmountLabel: 'Total en pesos',
    totalQuantityLabel: 'Total egresos',
    categoryFilter: 'expense',
    headers: [
      { key: 'detail', name: 'Detalles' },
      { key: 'date', name: 'Fecha' },
      { key: 'amount', name: 'Monto' },
      { key: 'currencyCode', name: 'Moneda' },
      { key: 'WayToPay.name', name: 'Forma de pago' },
      { key: 'status', name: 'Estado' }
    ],
    showStatus: true
  }
}

export const expenseStatusOptions = [
  { id: 'Pagado', name: 'Pagado' },
  { id: 'Pendiente', name: 'Pendiente' },
  { id: 'No pagado', name: 'No pagado' }
]
