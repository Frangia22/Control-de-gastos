import { afterEach, describe, it, expect, vi, beforeEach } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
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
  afterEach(() => {
    cleanup()
  })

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

  it('no abre un formulario por categoría cuando todavía no hay límites', async () => {
    vi.mocked(getAllCategories).mockResolvedValue([
      { id: 1, name: 'Comida', type: 'expense' },
      { id: 2, name: 'Transporte', type: 'expense' }
    ])
    vi.mocked(getBudgetsStatus).mockResolvedValue([])
    render(
      <MemoryRouter>
        <Budgets />
      </MemoryRouter>
    )
    expect(await screen.findByRole('heading', { name: 'Definí tu primer presupuesto' })).toBeInTheDocument()
    expect(screen.queryByLabelText('Límite mensual')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Definir el primero' }))
    expect(screen.getAllByRole('button', { name: 'Definir límite' })).toHaveLength(2)
  })

  it('abre solo el formulario de la categoría elegida', async () => {
    vi.mocked(getAllCategories).mockResolvedValue([
      { id: 1, name: 'Comida', type: 'expense' },
      { id: 2, name: 'Transporte', type: 'expense' }
    ])
    vi.mocked(getBudgetsStatus).mockResolvedValue([])
    render(
      <MemoryRouter>
        <Budgets />
      </MemoryRouter>
    )
    fireEvent.click(await screen.findByRole('button', { name: 'Definir el primero' }))
    const buttons = await screen.findAllByRole('button', { name: 'Definir límite' })
    fireEvent.click(buttons[1])
    expect(screen.getAllByLabelText('Límite mensual')).toHaveLength(1)
  })

  it('muestra el progreso y deja cerrado el editor cuando ya hay un límite', async () => {
    vi.mocked(getAllCategories).mockResolvedValue([
      { id: 1, name: 'Comida', type: 'expense' },
      { id: 2, name: 'Transporte', type: 'expense' }
    ])
    vi.mocked(getBudgetsStatus).mockResolvedValue([
      { id: 9, idCategory: 1, amount: 50000, spent: 10000, remaining: 40000, percentage: 20 }
    ])
    render(
      <MemoryRouter>
        <Budgets />
      </MemoryRouter>
    )
    expect(await screen.findByRole('progressbar', { name: /Comida/ })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Definí tu primer presupuesto' })).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Límite mensual')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Editar límite' })).toBeInTheDocument()
    expect(screen.queryByText('Transporte')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Agregar presupuesto' }))
    const search = screen.getByRole('searchbox')
    fireEvent.change(search, { target: { value: 'zzz' } })
    expect(screen.queryByText('Transporte')).toBeNull()
    fireEvent.change(search, { target: { value: 'trans' } })
    expect(screen.getByText('Transporte')).toBeInTheDocument()
  })
})
