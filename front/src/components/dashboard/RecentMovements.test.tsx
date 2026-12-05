import { cleanup, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, describe, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { RecentMovements } from './RecentMovements'
import type { DashboardMovementItem } from '../../types/dashboard'

const expense = (overrides: Partial<DashboardMovementItem>): DashboardMovementItem => ({
  id: 1,
  detail: 'Alquiler',
  date: '2026-09-01',
  amount: 80000,
  currencyCode: 'ARS',
  wayToPay: 'Efectivo',
  ...overrides
})

describe('RecentMovements status badge', () => {
  afterEach(() => {
    cleanup()
  })

  it('muestra Pagado o Por pagar como texto a partir del booleano', () => {
    render(
      <MemoryRouter>
        <RecentMovements
          incomes={[expense({ id: 9, detail: 'Sueldo', status: undefined })]}
          expenses={[
            expense({ id: 2, detail: 'Alquiler', status: false }),
            expense({ id: 3, detail: 'Luz', status: true })
          ]}
        />
      </MemoryRouter>
    )

    expect(screen.getByText('Por pagar').textContent).toBe('Por pagar')
    expect(screen.getByText('Pagado').textContent).toBe('Pagado')
    expect(screen.getByText('Por pagar').closest('li')).toHaveTextContent('Alquiler')
    expect(screen.getByText('Pagado').closest('li')).toHaveTextContent('Luz')
    expect(screen.getAllByText('Sueldo')[0].closest('li')).not.toHaveTextContent('Pagado')
  })
})
