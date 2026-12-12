const jwt = require('jsonwebtoken')
const { User } = require('../models')

function buildRes () {
  const res = { statusCode: null, body: null }
  res.status = (code) => { res.statusCode = code; return res }
  res.json = (payload) => { res.body = payload; return res }
  return res
}

describe('checkToken availability', () => {
  let checkToken
  let token

  beforeEach(() => {
    process.env.SESSION_SECRET = 'test-secret'
    token = jwt.sign({ idUser: 4, rol: 'Cliente' }, process.env.SESSION_SECRET)
    ;({ checkToken } = require('../helpers/tokengenator'))
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  const call = async () => {
    const res = buildRes()
    const next = vi.fn()
    await checkToken({ headers: { authorization: `Bearer ${token}` } }, res, next)
    return { res, next }
  }

  it('answers 503, not 401, when the user lookup fails so clients do not drop the session', async () => {
    vi.spyOn(User, 'findByPk').mockRejectedValue(new Error('db down'))
    const { res, next } = await call()
    expect(res.statusCode).toBe(503)
    expect(next).not.toHaveBeenCalled()
  })

  it('still answers 401 for a disabled user', async () => {
    vi.spyOn(User, 'findByPk').mockResolvedValue({ id: 4, status: false })
    const { res } = await call()
    expect(res.statusCode).toBe(401)
  })

  it('uses the role stored in the database, not the one frozen in the token', async () => {
    token = jwt.sign({ idUser: 4, rol: 'Admin', permissions: ['updateUser'] }, process.env.SESSION_SECRET)
    vi.spyOn(User, 'findByPk').mockResolvedValue({ id: 4, status: true, Rol: { rolName: 'Cliente' } })
    const req = { headers: { authorization: `Bearer ${token}` } }
    const next = vi.fn()

    await checkToken(req, buildRes(), next)

    expect(next).toHaveBeenCalled()
    expect(req.user.rol).toBe('Cliente')
    expect(req.user).not.toHaveProperty('permissions')
  })

  it('leaves the role empty when the user no longer has one', async () => {
    token = jwt.sign({ idUser: 4, rol: 'Admin' }, process.env.SESSION_SECRET)
    vi.spyOn(User, 'findByPk').mockResolvedValue({ id: 4, status: true, Rol: null })
    const req = { headers: { authorization: `Bearer ${token}` } }

    await checkToken(req, buildRes(), vi.fn())

    expect(req.user.rol).toBeUndefined()
  })

  it('still answers 401 for a bad signature', async () => {
    token = jwt.sign({ idUser: 4 }, 'another-secret')
    const { res } = await call()
    expect(res.statusCode).toBe(401)
  })

  it('lets an active user through', async () => {
    vi.spyOn(User, 'findByPk').mockResolvedValue({ id: 4, status: true })
    const { res, next } = await call()
    expect(next).toHaveBeenCalled()
    expect(res.statusCode).toBeNull()
  })
})

describe('checkToken keeps a trace of why the database failed', () => {
  it('logs the original error before answering 503', async () => {
    process.env.SESSION_SECRET = 'test-secret'
    const logger = require('../utils/winstonLogger')
    const { checkToken } = require('../helpers/tokengenator')
    const error = vi.spyOn(logger.api, 'error').mockImplementation(() => {})
    vi.spyOn(User, 'findByPk').mockRejectedValue(new TypeError('x is not a function'))
    const res = buildRes()

    await checkToken({ headers: { authorization: `Bearer ${jwt.sign({ idUser: 4 }, process.env.SESSION_SECRET)}` } }, res, vi.fn())

    expect(res.statusCode).toBe(503)
    expect(error).toHaveBeenCalledWith(expect.stringContaining('x is not a function'))
    vi.restoreAllMocks()
  })
})
