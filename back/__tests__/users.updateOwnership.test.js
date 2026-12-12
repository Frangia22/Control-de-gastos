const { Rol, Permission, PermissionRol } = require('../models')
const { allowSelfOrPermission } = require('../helpers/userAccess')

function buildRes () {
  const res = { statusCode: null, body: null }
  res.status = (code) => { res.statusCode = code; return res }
  res.json = (payload) => { res.body = payload; return res }
  return res
}

describe('PUT /users/:id ownership gate', () => {
  const gate = allowSelfOrPermission('updateUser')

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('lets a user edit their own profile without a permission lookup', async () => {
    const findRol = vi.spyOn(Rol, 'findOne')
    const next = vi.fn()
    await gate({ user: { idUser: 7, rol: 'Cliente' }, params: { id: '7' } }, buildRes(), next)
    expect(next).toHaveBeenCalledOnce()
    expect(findRol).not.toHaveBeenCalled()
  })

  it('forbids editing another user without the updateUser permission', async () => {
    vi.spyOn(Rol, 'findOne').mockResolvedValue({ id: 2 })
    vi.spyOn(Permission, 'findOne').mockResolvedValue({ id: 5 })
    vi.spyOn(PermissionRol, 'findOne').mockResolvedValue(null)
    const res = buildRes()
    const next = vi.fn()
    await gate({ user: { idUser: 7, rol: 'Cliente' }, params: { id: '8' } }, res, next)
    expect(res.statusCode).toBe(403)
    expect(next).not.toHaveBeenCalled()
  })

  it('lets an admin with updateUser edit another user', async () => {
    vi.spyOn(Rol, 'findOne').mockResolvedValue({ id: 1 })
    vi.spyOn(Permission, 'findOne').mockResolvedValue({ id: 5 })
    vi.spyOn(PermissionRol, 'findOne').mockResolvedValue({ idRol: 1 })
    const next = vi.fn()
    await gate({ user: { idUser: 1, rol: 'Admin' }, params: { id: '8' } }, buildRes(), next)
    expect(next).toHaveBeenCalledOnce()
  })
})
