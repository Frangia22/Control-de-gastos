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

  it('con tone error usa el borde de peligro y antepone "Error:" para lectores de pantalla', () => {
    render(<Popups showMessage tone='error' message='No se pudo guardar' onClick={vi.fn()} />)
    const toast = screen.getByRole('status')
    expect(toast.className).toContain('border-s-ft-danger')
    expect(toast.className).not.toMatch(/bg-ft-danger/)
    expect(toast.textContent).toContain('Error:')
    expect(toast.textContent).toContain('No se pudo guardar')
  })

  it('con tone success usa el borde de éxito y antepone "Listo:" para lectores de pantalla', () => {
    render(<Popups showMessage tone='success' message='Guardado' onClick={vi.fn()} />)
    const toast = screen.getByRole('status')
    expect(toast.className).toContain('border-s-ft-success')
    expect(toast.textContent).toContain('Listo:')
  })
})
