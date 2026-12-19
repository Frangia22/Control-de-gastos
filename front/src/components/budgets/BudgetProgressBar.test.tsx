import { TotalVisibility } from '../ui/TotalVisibility'
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { BudgetProgressBar } from './BudgetProgressBar'

afterEach(cleanup)

describe('BudgetProgressBar', () => {
  it('muestra montos en texto y atributos ARIA', () => {
    render(<BudgetProgressBar spent={30000} limit={50000} label='Comida' />)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '30000')
    expect(screen.getByText(/Gastado: \$ 30\.000/i)).toBeInTheDocument()
    expect(screen.getByText(/Límite: \$ 50\.000/i)).toBeInTheDocument()
  })
})

it('masks aggregate spending and remaining totals without hiding the configured limit', () => {
  render(<><TotalVisibility /><BudgetProgressBar spent={30000} limit={50000} label='Comida' /></>)
  fireEvent.click(screen.getByRole('button', { name: 'Ocultar totales' }))
  expect(document.body).not.toHaveTextContent(/30.000|20.000/)
  expect(document.body).toHaveTextContent('50.000')
  expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '60')
  fireEvent.click(screen.getByRole('button', { name: 'Mostrar totales' }))
  expect(document.body).toHaveTextContent('30.000')
})
