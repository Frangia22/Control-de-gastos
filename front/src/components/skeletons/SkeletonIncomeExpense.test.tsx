import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { SkeletonIncomeExpense } from './SkeletonIncomeExpense'

afterEach(cleanup)

describe('SkeletonIncomeExpense', () => {
  it('usa tokens del sistema (sin slate fijo ni hover) y respeta reduced-motion', async () => {
    const { container } = render(<SkeletonIncomeExpense />)
    expect(container.innerHTML).not.toMatch(/slate-|hover:/)
    expect(container.innerHTML).toMatch(/motion-safe:animate-pulse/)
    expect(container.innerHTML).not.toMatch(/(^|[\s"])animate-pulse/)
  })

  it('no anida regiones status (una sola región anunciada)', async () => {
    const { container } = render(<SkeletonIncomeExpense />)
    expect(container.querySelectorAll('[role="status"]').length).toBe(1)
    expect(await axe(container)).toHaveNoViolations()
  })
})
