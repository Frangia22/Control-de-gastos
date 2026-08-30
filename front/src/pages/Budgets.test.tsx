import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { axe } from 'vitest-axe'
import { MemoryRouter } from 'react-router-dom'
import Budgets from './Budgets'

vi.mock('../services/categories', () => ({
  getAllCategories: vi.fn()
}))

vi.mock('../services/budgets', () => ({
  getBudgetsStatus: vi.fn(),
  createBudget: vi.fn(),
  updateBudget: vi.fn()
}))

import { getAllCategories } from '../services/categories'
import { getBudgetsStatus } from '../services/budgets'

describe('Budgets page', () => {
  beforeEach(() => {
    vi.mocked(getAllCategories).mockRejectedValue(new Error('Error de red'))
    vi.mocked(getBudgetsStatus).mockResolvedValue([])
  })

  it('muestra error de API cuando falla la carga', async () => {
    render(
      <MemoryRouter>
        <Budgets />
      </MemoryRouter>
    )
    expect(await screen.findByRole('alert')).toHaveTextContent('Error de red')
  })

  it('no tiene violaciones axe serious o critical', async () => {
    vi.mocked(getAllCategories).mockResolvedValue([
      { id: 1, name: 'Comida', type: 'expense' }
    ])
    vi.mocked(getBudgetsStatus).mockResolvedValue([])
    const { container } = render(
      <MemoryRouter>
        <Budgets />
      </MemoryRouter>
    )
    await waitFor(() => expect(screen.getByText(/Presupuestos mensuales/i)).toBeInTheDocument())
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})
