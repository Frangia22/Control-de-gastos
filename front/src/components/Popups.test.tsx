import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { Popups } from './Popups'

afterEach(cleanup)

describe('Popups', () => {
  it('en mobile se apoya por encima de la barra inferior y en desktop vuelve al borde', () => {
    render(<Popups showMessage message='Guardado' onClick={vi.fn()} />)
    const toast = screen.getByRole('status')
    expect(toast.className).toMatch(/bottom-\[calc\(4rem\+env\(safe-area-inset-bottom\)/)
    expect(toast.className).toMatch(/lg:bottom-4/)
    expect(toast.className).not.toMatch(/(^|\s)bottom-4(\s|$)/)
  })
})
