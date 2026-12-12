const { Rol, Permission, PermissionRol } = require('../models')
const { hasPermission } = require('../helpers/tokengenator')

function buildRes () {
  const res = { statusCode: null, body: null }
  res.status = (code) => { res.statusCode = code; return res }
  res.json = (payload) => { res.body = payload; return res }
  return res
}

describe('hasPermission availability', () => {
  const gate = hasPermission('viewUsers')
  const req = { user: { idUser: 1, rol: 'Admin' } }

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('answers 503 instead of hanging when the permission lookup fails', async () => {
    vi.spyOn(Rol, 'findOne').mockRejectedValue(new Error('db down'))
    const res = buildRes()
    const next = vi.fn()

    await gate(req, res, next)

    expect(res.statusCode).toBe(503)
    expect(next).not.toHaveBeenCalled()
  })

  it('still answers 403 when the role lacks the permission', async () => {
    vi.spyOn(Rol, 'findOne').mockResolvedValue({ id: 1 })
    vi.spyOn(Permission, 'findOne').mockResolvedValue({ id: 2 })
    vi.spyOn(PermissionRol, 'findOne').mockResolvedValue(null)
    const res = buildRes()

    await gate(req, res, vi.fn())

    expect(res.statusCode).toBe(403)
  })

  it('calls next when the role has the permission', async () => {
    vi.spyOn(Rol, 'findOne').mockResolvedValue({ id: 1 })
    vi.spyOn(Permission, 'findOne').mockResolvedValue({ id: 2 })
    vi.spyOn(PermissionRol, 'findOne').mockResolvedValue({ idRol: 1 })
    const next = vi.fn()

    await gate(req, buildRes(), next)

    expect(next).toHaveBeenCalledOnce()
  })
})
