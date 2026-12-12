const jwt = require('jsonwebtoken')
const { User, Rol } = require('../models')
const { checkToken } = require('../helpers/tokengenator')
const { signUp, sendEmailResetPassword, resetPassword } = require('../services/auth')
const { generateResetToken } = require('../utils/resetPassword')

describe('recuperación y alta', () => {
  beforeAll(() => {
    process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'recovery-test-secret'
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('rechaza la sesión de un usuario deshabilitado', async () => {
    vi.spyOn(User, 'findByPk').mockResolvedValue({ id: 3, status: false })
    const token = jwt.sign(
      { idUser: 3, username: 'ana', rol: 'Cliente', permissions: [] },
      process.env.SESSION_SECRET
    )
    const res = { status: vi.fn().mockReturnValue({ json: vi.fn() }) }
    const next = vi.fn()
    await checkToken({ headers: { authorization: `Bearer ${token}` } }, res, next)
    expect(next).not.toHaveBeenCalled()
    expect(res.status).toHaveBeenCalledWith(401)
  })

  it('no acepta un token de restablecimiento como sesión', async () => {
    const token = jwt.sign({ email: 'ana@example.com', idUser: 1 }, process.env.SESSION_SECRET, {
      audience: 'password-reset',
      expiresIn: '10m'
    })
    const res = { status: vi.fn().mockReturnValue({ json: vi.fn() }) }
    const next = vi.fn()
    await checkToken({ headers: { authorization: `Bearer ${token}` } }, res, next)
    expect(next).not.toHaveBeenCalled()
    expect(res.status).toHaveBeenCalledWith(401)
  })

  it('responde igual si el correo no existe', async () => {
    vi.spyOn(User, 'findOne').mockResolvedValue(null)
    await expect(sendEmailResetPassword('nadie@example.com')).resolves.toEqual({ success: true })
  })

  it('rechaza un alta con contraseña débil o email inválido', async () => {
    await expect(signUp({ email: 'no-es-email', password: 'Secret1!' })).rejects.toMatchObject({ statusCode: 400 })
    await expect(signUp({ email: 'ana@example.com', password: 'corta' })).rejects.toMatchObject({ statusCode: 400 })
  })

  it('asigna el rol Cliente', async () => {
    vi.spyOn(Rol, 'findOne').mockResolvedValue({ id: 4 })
    vi.spyOn(User, 'findOne').mockResolvedValue(null)
    vi.spyOn(User, 'create').mockResolvedValue({ id: 9 })

    await signUp({ email: 'ana@example.com', password: 'Secret1!' })

    expect(User.create).toHaveBeenCalledWith(expect.objectContaining({ idRol: 4 }))
  })

  it('no reutiliza un token de restablecimiento después de cambiar la clave', async () => {
    const user = { email: 'ana@example.com', password: 'hash-viejo' }
    const token = generateResetToken(user)
    vi.spyOn(User, 'findOne').mockResolvedValue(user)
    vi.spyOn(User, 'update').mockResolvedValue([1])

    await resetPassword(token, 'Nueva1!a')
    user.password = 'hash-nuevo'
    await expect(resetPassword(token, 'OtraClave1!')).rejects.toThrow('Token not valid')
  })
})
