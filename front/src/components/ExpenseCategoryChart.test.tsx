import { cleanup, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('react-apexcharts', () => ({
  default: () => <div data-testid='category-chart' />
}))

import { ExpenseCategoryChart } from './ExpenseCategoryChart'

describe('ExpenseCategoryChart text alternative', () => {
  afterEach(() => {
    cleanup()
  })

  it('expone categoría, monto y porcentaje en una tabla', () => {
    render(<ExpenseCategoryChart data={[{ category: 'Comida', amount: 75 }, { category: 'Transporte', amount: 25 }]} />)

    expect(screen.getByRole('table', { name: 'Gastos por categoría' })).toBeInTheDocument()
    expect(screen.getByRole('rowheader', { name: 'Comida' })).toBeInTheDocument()
    expect(screen.getByRole('rowheader', { name: 'Transporte' })).toBeInTheDocument()
    const comida = screen.getByRole('rowheader', { name: 'Comida' }).closest('tr')
    expect(comida).toHaveTextContent('75%')
    expect(comida).toHaveTextContent('$')
    expect(screen.getByRole('rowheader', { name: 'Transporte' }).closest('tr')).toHaveTextContent('25%')
  })
})
