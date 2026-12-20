import { SkeletonAccount } from '../skeletons/SkeletonAccount'
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { LoadingSkeleton } from './LoadingSkeleton'
import { RowsSkeleton } from './RowsSkeleton'

afterEach(cleanup)

describe('LoadingSkeleton', () => {
  it('se anuncia como estado ocupado y solo anima si el usuario lo permite', () => {
    const { container } = render(<LoadingSkeleton lines={2} />)
    const status = screen.getByRole('status', { name: 'Cargando' })
    expect(status).toHaveAttribute('aria-busy', 'true')
    expect(container.innerHTML).toMatch(/motion-safe:animate-pulse/)
    expect(container.innerHTML).not.toMatch(/(^|[\s"])animate-pulse/)
  })
})

describe('RowsSkeleton', () => {
  it('replica filas de movimiento con tokens del sistema, sin colores slate fijos', async () => {
    const { container } = render(<RowsSkeleton rows={3} label='Cargando ingresos' />)
    expect(screen.getByRole('status', { name: 'Cargando ingresos' })).toHaveAttribute('aria-busy', 'true')
    expect(container.querySelectorAll('[data-skeleton-row]')).toHaveLength(3)
    expect(container.innerHTML).not.toMatch(/slate-/)
    expect(container.innerHTML).toMatch(/motion-safe:animate-pulse/)
    expect(await axe(container)).toHaveNoViolations()
  })
})

it('announces the account loading state without fixed slate colors', () => {
  const { container } = render(<SkeletonAccount />)
  expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true')
  expect(container.innerHTML).not.toMatch(/slate-/)
})
