import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { Password } from './Input'

afterEach(cleanup)

describe('Password', () => {
  it('permite nombrar el campo y declarar el autocompletado', () => {
    render(<Password label='Nueva contraseña' autoComplete='new-password' value='' onChange={() => {}} />)
    const input = screen.getByLabelText('Nueva contraseña')
    expect(input).toHaveAttribute('autocomplete', 'new-password')
  })

  it('mantiene "Contraseña" como etiqueta por defecto y alterna la visibilidad', () => {
    render(<Password value='' onChange={() => {}} />)
    const input = screen.getByLabelText('Contraseña')
    expect(input).toHaveAttribute('type', 'password')
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar contraseña' }))
    expect(input).toHaveAttribute('type', 'text')
  })

  it('no declara aria-invalid="false" (Pico dibuja un tilde verde si lo ve) y sí lo declara con error', () => {
    const { rerender } = render(<Password value='' onChange={() => {}} />)
    expect(screen.getByLabelText('Contraseña')).not.toHaveAttribute('aria-invalid')
    rerender(<Password value='' error='Muy corta' onChange={() => {}} />)
    expect(screen.getByLabelText('Contraseña')).toHaveAttribute('aria-invalid', 'true')
  })
})
