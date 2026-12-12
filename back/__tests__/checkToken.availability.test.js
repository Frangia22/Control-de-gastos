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
