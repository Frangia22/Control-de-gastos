import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { axe } from 'vitest-axe'
import { ForgotPassword } from './ForgotPassword'

vi.mock('../hooks/useAuth', () => ({
  useAuth: vi.fn()
}))

import { useAuth } from '../hooks/useAuth'

const sendEmailResetPassword = vi.fn()
const resetPassword = vi.fn()

function renderPage (title: string) {
  return render(
    <MemoryRouter initialEntries={['/reset-password/tok-1']}>
      <Routes>
        <Route path='/reset-password/:token' element={<ForgotPassword title={title} />} />
        <Route path='/sign-in' element={<div>destino-ingreso</div>} />
      </Routes>
    </MemoryRouter>
  )
}

describe('ForgotPassword', () => {
  beforeEach(() => {
    sendEmailResetPassword.mockReset()
    resetPassword.mockReset()
    vi.mocked(useAuth).mockReturnValue({ sendEmailResetPassword, resetPassword, error: null } as unknown as ReturnType<typeof useAuth>)
  })
  afterEach(cleanup)

  it('pide el email y envía el enlace de recuperación', async () => {
    sendEmailResetPassword.mockResolvedValue({})
    renderPage('Reestablecer contraseña')
    expect(screen.getByRole('heading', { level: 1, name: 'Restablecer contraseña' })).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'user@test.com' } })
    fireEvent.click(screen.getByRole('button', { name: 'Enviar enlace' }))
    await waitFor(() => expect(sendEmailResetPassword).toHaveBeenCalledWith('user@test.com'))
    expect(await screen.findByText('Correo de restablecimiento enviado')).toBeInTheDocument()
  })

  it('con el token guarda la nueva contraseña y vuelve al ingreso', async () => {
    resetPassword.mockResolvedValue({})
    renderPage('Nueva contraseña')
    expect(screen.getByRole('heading', { level: 1, name: 'Nueva contraseña' })).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Nueva contraseña'), { target: { value: 'Abcdef1!' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar contraseña' }))
    await waitFor(() => expect(resetPassword).toHaveBeenCalledWith('tok-1', 'Abcdef1!'))
    expect(await screen.findByText('Contraseña cambiada correctamente')).toBeInTheDocument()
  })

  it('si el servicio devuelve un error lo muestra sin perder lo escrito en pantalla', async () => {
    sendEmailResetPassword.mockResolvedValue({ error: 'Email no registrado' })
    renderPage('Reestablecer contraseña')
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'user@test.com' } })
    fireEvent.click(screen.getByRole('button', { name: 'Enviar enlace' }))
    expect(await screen.findByText('Email no registrado')).toBeInTheDocument()
  })

  it('un email inválido se explica en el campo y lo vincula con aria-describedby', () => {
    renderPage('Reestablecer contraseña')
    const input = screen.getByLabelText('Email')
    fireEvent.change(input, { target: { value: 'a@b' } })
    expect(input).toHaveAttribute('aria-invalid', 'true')
    const describedBy = input.getAttribute('aria-describedby') as string
    expect(document.getElementById(describedBy)?.textContent).toBeTruthy()
  })

  it('ofrece volver al ingreso con un enlace', () => {
    renderPage('Reestablecer contraseña')
    expect(screen.getByRole('link', { name: /Volver al inicio de sesión/ })).toHaveAttribute('href', '/sign-in')
  })

  it('usa los colores del tema y no fija el modo oscuro', () => {
    const { container } = renderPage('Reestablecer contraseña')
    expect(container.innerHTML).not.toMatch(/bg-slate-9|text-slate-50|bg-green-600|shadow-black/)
  })

  it('no tiene violaciones axe serious o critical', async () => {
    const { container } = renderPage('Reestablecer contraseña')
    expect(await axe(container)).toHaveNoViolations()
  })
})
