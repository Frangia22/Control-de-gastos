const jwt = require('jsonwebtoken')
const { User } = require('../models')

function buildRes () {
  const res = { statusCode: null, body: null }
  res.status = (code) => { res.statusCode = code; return res }
  res.json = (payload) => { res.body = payload; return res }
  return res
}

describe('GET /auth/verify-token', () => {
  let authController

  beforeEach(() => {
    process.env.SESSION_SECRET = 'test-secret'
    vi.resetModules()
    authController = require('../controllers/auth')
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  const call = async (token) => {
    const res = buildRes()
    await authController.verifyToken({ headers: { authorization: `Bearer ${token}` }, query: {} }, res)
    return res
  }

  it('accepts a valid token of an active account', async () => {
    vi.spyOn(User, 'findByPk').mockResolvedValue({ id: 4, status: true })
    const token = jwt.sign({ idUser: 4, rol: 'Cliente' }, process.env.SESSION_SECRET)

    const res = await call(token)

    expect(res.statusCode).toBe(200)
    expect(res.body.decodedToken).toMatchObject({ idUser: 4 })
  })

  it('rejects a valid token whose account was disabled', async () => {
    vi.spyOn(User, 'findByPk').mockResolvedValue({ id: 4, status: false })
    const token = jwt.sign({ idUser: 4 }, process.env.SESSION_SECRET)

    const res = await call(token)

    expect(res.statusCode).toBe(401)
    expect(res.body).toEqual({ error: 'Token invalido' })
  })

  it('rejects a valid token whose account no longer exists', async () => {
    vi.spyOn(User, 'findByPk').mockResolvedValue(null)
    const token = jwt.sign({ idUser: 4 }, process.env.SESSION_SECRET)

    expect((await call(token)).statusCode).toBe(401)
  })

  it('answers 401, not 500, for a badly signed token', async () => {
    const token = jwt.sign({ idUser: 4 }, 'another-secret')

    const res = await call(token)

    expect(res.statusCode).toBe(401)
    expect(res.body).toEqual({ error: 'Token invalido' })
  })

  it('answers 401, not 500, for a password-reset token', async () => {
    const token = jwt.sign({ idUser: 4, aud: 'password-reset' }, process.env.SESSION_SECRET)

    const res = await call(token)

    expect(res.statusCode).toBe(401)
  })

  it('keeps answering "Token expirado" for an expired one, which is what the app listens for', async () => {
    const token = jwt.sign({ idUser: 4 }, process.env.SESSION_SECRET, { expiresIn: -10 })

    const res = await call(token)

    expect(res.statusCode).toBe(401)
    expect(res.body).toEqual({ error: 'Token expirado' })
  })

  it('answers 503, not a logout, when the database is down', async () => {
    vi.spyOn(User, 'findByPk').mockRejectedValue(new Error('connection lost'))
    const token = jwt.sign({ idUser: 4 }, process.env.SESSION_SECRET)

    const res = await call(token)

    expect(res.statusCode).toBe(503)
    expect(res.body).toEqual({ error: 'Servicio no disponible' })
  })

  it('answers 404 "No hay token" without a token, as before', async () => {
    const res = buildRes()
    await authController.verifyToken({ headers: {}, query: {} }, res)
    expect(res.statusCode).toBe(404)
  })
})

describe('verify-token keeps a trace of why the database failed', () => {
  it('logs the original error before answering 503', async () => {
    process.env.SESSION_SECRET = 'test-secret'
    vi.resetModules()
    const logger = require('../utils/winstonLogger')
    const authController = require('../controllers/auth')
    const error = vi.spyOn(logger.api, 'error').mockImplementation(() => {})
    vi.spyOn(User, 'findByPk').mockRejectedValue(new TypeError('x is not a function'))
    const token = jwt.sign({ idUser: 4 }, process.env.SESSION_SECRET)
    const res = buildRes()

    await authController.verifyToken({ headers: { authorization: `Bearer ${token}` }, query: {} }, res)

    expect(res.statusCode).toBe(503)
    expect(error).toHaveBeenCalledWith(expect.stringContaining('x is not a function'))
    vi.restoreAllMocks()
  })
})
