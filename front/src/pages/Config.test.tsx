import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { axe } from 'vitest-axe'
import { Config } from './Config'

vi.mock('../hooks/useRolAndPermissions', () => ({
  useRolAndPermissions: vi.fn()
}))

import { useRolAndPermissions } from '../hooks/useRolAndPermissions'

const getDataRolsAndPermissions = vi.fn()

function mockRoles (overrides: Record<string, unknown> = {}) {
  vi.mocked(useRolAndPermissions).mockReturnValue({
    dataRols: [
      { id: 1, rolName: 'Admin', Permissions: [{ name: 'viewUsers' }, { name: 'viewMovements' }] },
      { id: 2, rolName: 'User', Permissions: [] }
    ],
    rols: [{ id: 1, name: 'Admin' }, { id: 2, name: 'User' }],
    permissions: [{ id: 1, name: 'viewUsers' }],
    getDataRolsAndPermissions,
    assignedPermisison: vi.fn(),
    deletedPermisison: vi.fn(),
    loading: false,
    error: null,
    ...overrides
  } as unknown as ReturnType<typeof useRolAndPermissions>)
}

describe('Config page', () => {
  beforeEach(() => {
    getDataRolsAndPermissions.mockReset()
    mockRoles()
  })
  afterEach(cleanup)

  it('se ve en mobile: un único h1 y nada oculto por debajo de lg', () => {
    const { container } = render(<Config />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1, name: 'Roles y permisos' })).toBeInTheDocument()
    expect(container.querySelector('.hidden')).toBeNull()
  })

  it('lista cada rol con sus permisos y dice cuando no tiene ninguno', () => {
    render(<Config />)
    expect(screen.getByText('viewUsers, viewMovements')).toBeInTheDocument()
    expect(screen.getByText('Sin permisos')).toBeInTheDocument()
  })

  it('ofrece asignar y quitar permisos con formularios de nombre accesible', () => {
    render(<Config />)
    expect(screen.getByRole('button', { name: 'Asignar' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Quitar' })).toBeInTheDocument()
  })

  it('si falla la carga muestra el error con reintento', () => {
    mockRoles({ dataRols: [], error: 'Sin conexión' })
    render(<Config />)
    expect(screen.getByRole('alert')).toHaveTextContent('Sin conexión')
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(getDataRolsAndPermissions).toHaveBeenCalled()
  })

  it('no tiene violaciones axe serious o critical', async () => {
    const { container } = render(<Config />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
