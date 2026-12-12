const { Rol, Permission, PermissionRol } = require('../models')
const { stripPrivilegedUserFields } = require('../helpers/userAccess')

describe('stripPrivilegedUserFields', () => {
  const body = { firstname: 'Ana', idRol: 1, status: true }
  const build = () => ({ user: { idUser: 5, rol: 'Cliente', permissions: ['updateUser'] }, body: { ...body } })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('strips idRol and status when the database says the role lost updateUser, even if the token still lists it', async () => {
    vi.spyOn(Rol, 'findOne').mockResolvedValue({ id: 2 })
    vi.spyOn(Permission, 'findOne').mockResolvedValue({ id: 9 })
    vi.spyOn(PermissionRol, 'findOne').mockResolvedValue(null)
    const req = build()
    const next = vi.fn()

    await stripPrivilegedUserFields(req, {}, next)

    expect(req.body).toEqual({ firstname: 'Ana' })
    expect(next).toHaveBeenCalledOnce()
  })

  it('keeps idRol and status for a role that currently has updateUser', async () => {
    vi.spyOn(Rol, 'findOne').mockResolvedValue({ id: 1 })
    vi.spyOn(Permission, 'findOne').mockResolvedValue({ id: 9 })
    vi.spyOn(PermissionRol, 'findOne').mockResolvedValue({ idRol: 1 })
    const req = build()

    await stripPrivilegedUserFields(req, {}, vi.fn())

    expect(req.body).toEqual(body)
  })

  it('strips the fields when the permission lookup fails', async () => {
    vi.spyOn(Rol, 'findOne').mockRejectedValue(new Error('db down'))
    const req = build()
    const next = vi.fn()

    await stripPrivilegedUserFields(req, {}, next)

    expect(req.body).toEqual({ firstname: 'Ana' })
    expect(next).toHaveBeenCalledOnce()
  })
})
