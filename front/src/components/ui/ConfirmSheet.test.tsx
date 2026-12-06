import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { ConfirmSheet } from './ConfirmSheet'

afterEach(cleanup)

const baseProps = {
  open: true,
  title: 'Eliminar wallet',
  message: '¿Eliminar la wallet «Lemon»? No se puede deshacer.',
  confirmLabel: 'Eliminar',
  onConfirm: vi.fn(),
  onCancel: vi.fn()
}

describe('ConfirmSheet', () => {
  it('muestra el mensaje en lenguaje claro dentro de un diálogo con nombre accesible', () => {
    render(<ConfirmSheet {...baseProps} />)
    const dialog = screen.getByRole('dialog', { name: 'Eliminar wallet' })
    expect(dialog.getAttribute('aria-describedby')).toBeTruthy()
    expect(screen.getByText('¿Eliminar la wallet «Lemon»? No se puede deshacer.')).toBeTruthy()
  })

  it('confirma y cancela con sus botones', () => {
    const onConfirm = vi.fn()
    const onCancel = vi.fn()
    render(<ConfirmSheet {...baseProps} onConfirm={onConfirm} onCancel={onCancel} />)
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('pone el foco inicial en Cancelar, la acción segura', () => {
    render(<ConfirmSheet {...baseProps} />)
    expect(screen.getByRole('button', { name: 'Cancelar' }).hasAttribute('data-autofocus')).toBe(true)
  })

  it('mientras trabaja deshabilita la confirmación para evitar dobles envíos', () => {
    render(<ConfirmSheet {...baseProps} busy />)
    expect((screen.getByRole('button', { name: 'Eliminar' }) as HTMLButtonElement).disabled).toBe(true)
  })
})
