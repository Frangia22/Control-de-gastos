import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { Popups } from './Popups'

afterEach(cleanup)

describe('Popups', () => {
  it('en mobile aparece arriba, bajo la barra superior, para no tapar acciones inferiores', () => {
    render(<Popups showMessage message='Guardado' onClick={vi.fn()} />)
    const toast = screen.getByRole('status')
    expect(toast.className).toMatch(/top-\[calc\(4rem\+env\(safe-area-inset-top\)/)
    expect(toast.className).toMatch(/lg:bottom-4/)
    expect(toast.className).not.toMatch(/(^|\s)bottom-/)
  })
})
