import { ThemeContext } from '../theme/useTheme'
import { cleanup, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('react-apexcharts', () => ({
  default: ({ options }: { options: { theme: { mode: string } } }) => <div data-testid='category-chart' data-mode={options.theme.mode} />
}))

import { ExpenseCategoryChart } from './ExpenseCategoryChart'

describe('ExpenseCategoryChart text alternative', () => {
  afterEach(() => {
    cleanup()
  })

  it('expone categoría, monto y porcentaje en una tabla', () => {
    render(<ThemeContext.Provider value={{ preference: 'system', resolvedTheme: 'light', setThemePreference: vi.fn() }}><ExpenseCategoryChart data={[{ category: 'Comida', amount: 75 }, { category: 'Transporte', amount: 25 }]} /></ThemeContext.Provider>)

    expect(screen.getByRole('table', { name: 'Gastos por categoría' })).toBeInTheDocument()
    expect(screen.getByRole('rowheader', { name: 'Comida' })).toBeInTheDocument()
    expect(screen.getByRole('rowheader', { name: 'Transporte' })).toBeInTheDocument()
    const comida = screen.getByRole('rowheader', { name: 'Comida' }).closest('tr')
    expect(comida).toHaveTextContent('75%')
    expect(comida).toHaveTextContent('$')
    expect(screen.getByRole('rowheader', { name: 'Transporte' }).closest('tr')).toHaveTextContent('25%')
  })
})

it('updates the chart when the resolved theme changes', () => {
  const chart = (resolvedTheme: 'light' | 'dark') => (
    <ThemeContext.Provider value={{ preference: 'system', resolvedTheme, setThemePreference: vi.fn() }}>
      <ExpenseCategoryChart data={[{ category: 'Comida', amount: 75 }]} />
    </ThemeContext.Provider>
  )
  const view = render(chart('light'))
  expect(screen.getByTestId('category-chart')).toHaveAttribute('data-mode', 'light')
  view.rerender(chart('dark'))
  expect(screen.getByTestId('category-chart')).toHaveAttribute('data-mode', 'dark')
})
