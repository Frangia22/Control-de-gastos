const { Rol, Permission, PermissionRol, User } = require('../models')

describe('guardas de roles', () => {
  let rolsService

  beforeEach(() => {
    vi.resetModules()
    rolsService = require('../services/rols')
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('no elimina un rol que todavía tiene usuarios', async () => {
    vi.spyOn(User, 'count').mockResolvedValue(2)
    vi.spyOn(Rol, 'destroy').mockResolvedValue(1)

    await expect(rolsService.deleteRole('3')).rejects.toThrow('todavía tiene usuarios')
    expect(Rol.destroy).not.toHaveBeenCalled()
  })

  it('no quita permisos del último administrador', async () => {
    vi.spyOn(Rol, 'findOne').mockResolvedValue({ id: 1, rolName: 'Admin' })
    vi.spyOn(Permission, 'findOne').mockResolvedValue({ id: 5, name: 'viewUsers' })
    vi.spyOn(PermissionRol, 'findOne').mockResolvedValue({ id: 8 })
    vi.spyOn(User, 'count').mockResolvedValue(1)
    vi.spyOn(PermissionRol, 'destroy').mockResolvedValue(1)

    await expect(rolsService.deletePermission({ idRol: 1, idPermission: 5 }))
      .rejects.toThrow('último administrador')
    expect(PermissionRol.destroy).not.toHaveBeenCalled()
  })
})
