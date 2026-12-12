const bcrypt = require('bcryptjs')
const { User, Rol } = require('../models')

const validUser = {
  firstname: 'Ana',
  lastname: 'Paz',
  username: 'anapaz',
  email: 'ana@example.com',
  password: 'Secret1!',
  status: true,
  idRol: 2
}

const transaction = { LOCK: { UPDATE: 'UPDATE' } }

describe('guardas de usuarios', () => {
  let usersService

  beforeEach(() => {
    vi.resetModules()
    usersService = require('../services/users')
    vi.spyOn(User.sequelize, 'transaction').mockImplementation(async (work) => work(transaction))
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('rechaza un email duplicado', async () => {
    vi.spyOn(User, 'findAll').mockResolvedValue([{ id: 4 }])
    vi.spyOn(User, 'create').mockResolvedValue({ id: 9 })

    const created = await usersService.createUser(validUser)

    expect(created).toBe(false)
    expect(User.create).not.toHaveBeenCalled()
  })

  it('exige validatePassword al cambiar la contraseña', async () => {
    vi.spyOn(User, 'findByPk').mockResolvedValue({
      id: 3,
      password: bcrypt.hashSync('Secret1!', 4)
    })
    vi.spyOn(User, 'update').mockResolvedValue([1])

    await expect(usersService.updateUser(3, {
      ...validUser,
      password: 'Secret1!',
      newPassword: 'corta'
    })).rejects.toThrow('La contraseña debe tener al menos 8 caracteres')
    expect(User.update).not.toHaveBeenCalled()
  })

  it('actualiza el estado solo con { status }', async () => {
    vi.spyOn(User, 'findByPk').mockResolvedValue({ id: 3 })
    vi.spyOn(User, 'update').mockResolvedValue([1])
    vi.spyOn(Rol, 'findOne').mockResolvedValue({ id: 1 })
    vi.spyOn(User, 'findAll').mockResolvedValue([{ id: 1 }, { id: 3 }])

    await usersService.updateStatusUser(3, { status: 0, idRol: 1, password: 'Secret1!' })

    expect(User.update).toHaveBeenCalledWith({ status: false }, { where: { id: 3 }, transaction })
  })

  it('no deja borrar ids inválidos, el lote entero ni al propio usuario', async () => {
    vi.spyOn(User, 'destroy').mockResolvedValue(1)

    await expect(usersService.deleteUser('1,0', 9)).rejects.toMatchObject({ statusCode: 400 })
    await expect(usersService.deleteUser('3', 3)).rejects.toMatchObject({ statusCode: 400 })
    await expect(usersService.deleteUser(Array.from({ length: 21 }, (_, index) => index + 1).join(','), 99))
      .rejects.toMatchObject({ statusCode: 400 })
    expect(User.destroy).not.toHaveBeenCalled()
  })

  it('no deja borrar al último administrador', async () => {
    vi.spyOn(Rol, 'findOne').mockResolvedValue({ id: 1, rolName: 'Admin' })
    vi.spyOn(User, 'findAll').mockResolvedValue([{ id: 1 }])
    vi.spyOn(User, 'destroy').mockResolvedValue(1)

    await expect(usersService.deleteUser('1', 9)).rejects.toThrow('último administrador')
    expect(User.destroy).not.toHaveBeenCalled()
  })
})
