import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { axe } from 'vitest-axe'
import { Users } from './Users'

vi.mock('../hooks/useUser', () => ({
  useUser: vi.fn()
}))

import { useUser } from '../hooks/useUser'

const getUsers = vi.fn()
const updateUserStatus = vi.fn()

const rows = [
  { id: 1, username: 'fran', email: 'fran@test.com', 'Rol.rolName': 'Admin', status: 1 },
  { id: 2, username: 'ana', email: 'ana@test.com', 'Rol.rolName': 'User', status: 0 }
]

function mockUsers (overrides: Record<string, unknown> = {}) {
  vi.mocked(useUser).mockReturnValue({
    dataRow: rows,
    getUsers,
    updateUserStatus,
    currentPage: 0,
    totalPages: 1,
    loading: false,
    error: null,
    ...overrides
  } as unknown as ReturnType<typeof useUser>)
}

describe('Users page', () => {
  beforeEach(() => {
    getUsers.mockReset()
    updateUserStatus.mockReset().mockResolvedValue({ ok: true })
    mockUsers()
  })
  afterEach(cleanup)

  it('se ve en mobile: tiene un h1 y no oculta el contenido por debajo de lg', () => {
    const { container } = render(<Users />)
    expect(screen.getByRole('heading', { level: 1, name: 'Usuarios' })).toBeInTheDocument()
    expect(container.querySelector('.hidden')).toBeNull()
  })

  it('lista cada usuario con su email, su rol y su estado escrito en texto', () => {
    render(<Users />)
    expect(screen.getByText('fran@test.com')).toBeInTheDocument()
    expect(screen.getByText('Admin')).toBeInTheDocument()
    expect(screen.getByText('Activo')).toBeInTheDocument()
    expect(screen.getByText('Inactivo')).toBeInTheDocument()
  })

  it('desactiva y activa con un botón que nombra al usuario', async () => {
    render(<Users />)
    fireEvent.click(screen.getByRole('button', { name: 'Desactivar a fran' }))
    expect(updateUserStatus).toHaveBeenCalledWith(1, { status: 0 })
    fireEvent.click(screen.getByRole('button', { name: 'Activar a ana' }))
    expect(updateUserStatus).toHaveBeenCalledWith(2, { status: 1 })
    await waitFor(() => expect(getUsers).toHaveBeenCalled())
  })

  it('avisa el resultado con un mensaje claro, sin signos de exclamación', async () => {
    render(<Users />)
    fireEvent.click(screen.getByRole('button', { name: 'Desactivar a fran' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Usuario desactivado.')
  })

  it('si falla la carga muestra el error con reintento', () => {
    mockUsers({ dataRow: [], error: 'Sin conexión' })
    render(<Users />)
    expect(screen.getByRole('alert')).toHaveTextContent('Sin conexión')
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(getUsers).toHaveBeenCalled()
  })

  it('sin usuarios muestra un estado vacío en lugar de una tabla en blanco', () => {
    mockUsers({ dataRow: [] })
    render(<Users />)
    expect(screen.getByText('No hay usuarios para mostrar')).toBeInTheDocument()
  })

  it('mientras carga anuncia el estado de carga', () => {
    mockUsers({ dataRow: [], loading: true })
    render(<Users />)
    expect(screen.getByRole('status', { name: 'Cargando usuarios' })).toBeInTheDocument()
  })

  it('no tiene violaciones axe serious o critical', async () => {
    const { container } = render(<Users />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
