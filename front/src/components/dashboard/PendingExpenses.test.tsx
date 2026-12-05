import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { PendingExpenses } from './PendingExpenses'
import type { PendingExpensesData } from '../../types/dashboard'

const pending: PendingExpensesData = {
  items: [
    { id: 2, date: '2026-09-01', detail: 'Alquiler', amount: 80000, currencyCode: 'ARS', status: false },
    { id: 6, date: '2026-10-03', detail: 'Expensas', amount: 45000, currencyCode: 'ARS', status: false },
    { id: 1, date: '2026-11-12', detail: 'Luz', amount: 20000, currencyCode: 'ARS', status: false },
    { id: 9, date: '2026-11-20', detail: 'Cuarto que no entra', amount: 1, currencyCode: 'ARS', status: false }
  ],
  summary: {
    count: 4,
    totalArs: 235000,
    oldestDate: '2026-09-01',
    overdueCount: 4,
    conversionStatus: 'ok'
  }
}

function renderBlock (props: Partial<React.ComponentProps<typeof PendingExpenses>> = {}) {
  const onRetry = props.onRetry ?? vi.fn()
  render(
    <MemoryRouter>
      <div style={{ width: 375 }}>
        <PendingExpenses data={props.data ?? null} error={props.error ?? null} onRetry={onRetry} />
      </div>
    </MemoryRouter>
  )
  return { onRetry }
}

describe('PendingExpenses', () => {
  afterEach(() => {
    cleanup()
  })

  it('muestra el total, la cantidad, el más antiguo y hasta tres pendientes', () => {
    renderBlock({ data: pending })

    const link = screen.getByRole('link', { name: /Por pagar/ })
    expect(link).toHaveAttribute('href', '/expense')
    expect(link).toHaveTextContent('4 gastos por pagar')
    expect(link).toHaveTextContent('4 atrasados')
    expect(link).toHaveTextContent(/septiembre/i)
    expect(link.textContent).toMatch(/235[.\s]000/)
    expect(screen.getByText('Alquiler')).toBeInTheDocument()
    expect(screen.getByText('Expensas')).toBeInTheDocument()
    expect(screen.getByText('Luz')).toBeInTheDocument()
    expect(screen.queryByText('Cuarto que no entra')).not.toBeInTheDocument()
    expect(screen.getByText('Ver todos')).toBeInTheDocument()
  })

  it('muestra Todo al día cuando no hay pendientes', () => {
    renderBlock({
      data: {
        items: [],
        summary: {
          count: 0,
          totalArs: 0,
          oldestDate: null,
          overdueCount: 0,
          conversionStatus: 'ok'
        }
      }
    })

    expect(screen.getByText('Todo al día')).toBeInTheDocument()
    expect(screen.queryByText(/\$\s*0/)).not.toBeInTheDocument()
  })

  it('el error no muestra Todo al día y permite reintentar', () => {
    const { onRetry } = renderBlock({
      error: new Error('network'),
      data: {
        items: [],
        summary: {
          count: 0,
          totalArs: 0,
          oldestDate: null,
          overdueCount: 0,
          conversionStatus: 'ok'
        }
      }
    })

    expect(screen.getByRole('alert')).toHaveTextContent('No pudimos cargar tus pendientes')
    expect(screen.queryByText('Todo al día')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('sin cotización no muestra $0', () => {
    renderBlock({
      data: {
        items: [{ id: 2, date: '2026-09-01', detail: 'Alquiler', amount: 10, currencyCode: 'USD', status: false }],
        summary: {
          count: 2,
          totalArs: null,
          oldestDate: '2026-09-01',
          overdueCount: 1,
          conversionStatus: 'unavailable'
        }
      }
    })

    const link = screen.getByRole('link', { name: /Por pagar/ })
    expect(link).toHaveTextContent('No pudimos calcular el total')
    expect(link).toHaveTextContent('2 gastos por pagar')
    expect(screen.queryByText('Todo al día')).not.toBeInTheDocument()
    expect(screen.queryByText(/\$\s*0/)).not.toBeInTheDocument()
  })

  it('a 375 px el detalle largo hace wrap y el bloque no desborda', () => {
    const detail = 'Alquiler del departamento de la calle que tiene un nombre larguísimo sin espaciosintermediosquenodeberíanromperelayout'
    renderBlock({
      data: {
        items: [{ id: 2, date: '2026-09-01', detail, amount: 80000, currencyCode: 'ARS', status: false }],
        summary: {
          count: 1,
          totalArs: 80000,
          oldestDate: '2026-09-01',
          overdueCount: 0,
          conversionStatus: 'ok'
        }
      }
    })

    const text = screen.getByText(detail)
    expect(text).toHaveClass('break-words')
    expect(text.className).not.toMatch(/truncate/)
    const region = screen.getByRole('region', { name: 'Por pagar' })
    expect(region).toHaveClass('overflow-x-hidden')
    expect(region).toHaveClass('max-w-full')
    expect(text.textContent).toBe(detail)
  })

  it('el estado de carga tampoco muestra el spinner de Pico', () => {
    renderBlock({ data: null })

    const busy = document.querySelector('[aria-busy="true"]')
    expect(busy?.className).toContain('before:!content-none')
  })

  it('empieza la segunda frase con mayúscula', () => {
    renderBlock({ data: pending })

    const link = screen.getByRole('link', { name: /Por pagar/ })
    expect(link).toHaveTextContent('El más antiguo:')
    expect(link.textContent).not.toMatch(/\. el /)
  })

  it('fija el color del texto para que Pico no lo pinte como enlace', () => {
    renderBlock({ data: pending })

    const link = screen.getByRole('link', { name: /Por pagar/ })
    expect(link.className).toContain('text-ft-text')
    expect(link.className).toContain('dark:text-ft-text-dark')
    expect(link.className).not.toContain('text-inherit')
  })
})
