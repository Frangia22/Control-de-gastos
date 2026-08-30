import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { BudgetProgressBar } from './BudgetProgressBar'

describe('BudgetProgressBar', () => {
  it('muestra montos en texto y atributos ARIA', () => {
    render(<BudgetProgressBar spent={30000} limit={50000} label='Comida' />)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '30000')
    expect(screen.getByText(/Gastado: \$ 30\.000/i)).toBeInTheDocument()
    expect(screen.getByText(/Límite: \$ 50\.000/i)).toBeInTheDocument()
  })
})
