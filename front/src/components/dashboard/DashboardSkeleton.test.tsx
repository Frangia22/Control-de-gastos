import { cleanup, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, describe, expect, it } from 'vitest'
import { DashboardSkeleton } from './DashboardSkeleton'

describe('DashboardSkeleton', () => {
  afterEach(() => {
    cleanup()
  })

  it('anuncia Cargando resumen, marca aria-busy y no anima si el usuario reduce el movimiento', () => {
    render(<DashboardSkeleton />)

    const status = screen.getByText('Cargando resumen')
    const busy = status.closest('[aria-busy="true"]')
    expect(busy).toHaveAttribute('aria-busy', 'true')
    expect(busy?.className).toContain('motion-safe:animate-pulse')
    expect(busy?.className).not.toMatch(/(^|\s)animate-pulse(\s|$)/)
    expect(busy?.querySelector('[data-slot="balance"]')).not.toBeNull()
    expect(busy?.querySelector('[data-slot="pending"]')).not.toBeNull()
    expect(busy?.querySelectorAll('[data-slot="summary-cell"]')).toHaveLength(3)
    expect(busy?.querySelectorAll('[data-slot="movement-list"]')).toHaveLength(2)
  })

  it('apaga el spinner que Pico dibuja sobre aria-busy, para no mostrar dos indicadores de carga', () => {
    render(<DashboardSkeleton />)

    const busy = screen.getByText('Cargando resumen').closest('[aria-busy="true"]')
    expect(busy?.className).toContain('before:!content-none')
  })

  it('pinta las barras con un tono distinto al fondo oscuro de la página', () => {
    render(<DashboardSkeleton />)

    const busy = screen.getByText('Cargando resumen').closest('[aria-busy="true"]')
    expect(busy?.innerHTML).not.toContain('dark:bg-ft-surface-muted-dark')
    expect(busy?.querySelector('[data-slot="pending"]')?.className).toContain('dark:bg-ft-surface-dark')
  })
})
