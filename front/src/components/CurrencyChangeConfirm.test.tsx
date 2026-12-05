import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, createEvent, fireEvent, render, screen } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { CurrencyChangeConfirm } from './CurrencySelector'

afterEach(cleanup)

describe('CurrencyChangeConfirm', () => {
  it('se abre como <dialog> modal nativo (queda por encima del formulario, que también es top layer)', () => {
    render(<CurrencyChangeConfirm visible onConfirm={vi.fn()} onCancel={vi.fn()} />)
    const dialog = screen.getByRole('dialog', { name: 'Cambiar moneda' })
    expect(dialog.tagName).toBe('DIALOG')
    expect(dialog).toHaveAttribute('open')
    expect(dialog).toHaveAccessibleDescription(/no se convertirá automáticamente/i)
  })

  it('permanece cerrado mientras visible es false', () => {
    render(<CurrencyChangeConfirm visible={false} onConfirm={vi.fn()} onCancel={vi.fn()} />)
    expect(document.querySelector('dialog')).not.toHaveAttribute('open')
  })

  it('Confirmar y Cancelar llaman a sus callbacks', () => {
    const onConfirm = vi.fn()
    const onCancel = vi.fn()
    render(<CurrencyChangeConfirm visible onConfirm={onConfirm} onCancel={onCancel} />)
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('Escape cancela el cambio', () => {
    const onCancel = vi.fn()
    render(<CurrencyChangeConfirm visible onConfirm={vi.fn()} onCancel={onCancel} />)
    const dialog = document.querySelector('dialog') as HTMLDialogElement
    fireEvent(dialog, createEvent('cancel', dialog, { cancelable: true }))
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('no tiene violaciones axe', async () => {
    const { container } = render(<CurrencyChangeConfirm visible onConfirm={vi.fn()} onCancel={vi.fn()} />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
