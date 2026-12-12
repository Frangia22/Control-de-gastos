const bcrypt = require('bcryptjs')
const { User, Rol } = require('../models')

// What the database answers when two requests race and the unique index on
// Users.email or Users.username rejects the second one.
const uniqueViolation = () => Object.assign(new Error('Validation error'), { name: 'SequelizeUniqueConstraintError' })

const stored = { id: 3, email: 'ana@example.com', username: 'anapaz', password: bcrypt.hashSync('Secret1!', 4) }

describe('a unique index rejecting a race answers like the normal duplicate check', () => {
  let usersService
  let authService

  beforeEach(() => {
    vi.resetModules()
    usersService = require('../services/users')
    authService = require('../services/auth')
    vi.spyOn(User, 'findOne').mockResolvedValue(null)
    vi.spyOn(User, 'findAll').mockResolvedValue([])
    vi.spyOn(User, 'findByPk').mockResolvedValue(stored)
    vi.spyOn(Rol, 'findOne').mockResolvedValue({ id: 2 })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('sign-up says the email is already registered, not a server error', async () => {
    vi.spyOn(User, 'create').mockRejectedValue(uniqueViolation())

    await expect(authService.signUp({ email: 'new@example.com', password: 'Secret1!x' }))
      .rejects.toThrow('El email o username ya esta registrado')
  })

  it('creating a user as an admin answers "already in use" like the existing check', async () => {
    vi.spyOn(User, 'create').mockRejectedValue(uniqueViolation())

    const result = await usersService.createUser({
      firstname: 'Bob',
      lastname: 'Paz',
      username: 'bobpaz@example.com',
      email: 'bobpaz@example.com',
      password: 'Secret1!x',
      status: true,
      idRol: 2
    })

    expect(result).toBe(false)
  })

  it('editing a profile answers 409', async () => {
    vi.spyOn(User, 'update').mockRejectedValue(uniqueViolation())

    await expect(usersService.updateUser(3, {
      firstname: 'Ana',
      lastname: 'Paz',
      username: 'anapaz',
      email: 'new@example.com',
      password: 'Secret1!'
    }, 3)).rejects.toMatchObject({ statusCode: 409 })
  })

  it('any other database error still fails as before', async () => {
    vi.spyOn(User, 'create').mockRejectedValue(new Error('connection lost'))

    await expect(authService.signUp({ email: 'new@example.com', password: 'Secret1!x' }))
      .rejects.toThrow('connection lost')
  })
})
