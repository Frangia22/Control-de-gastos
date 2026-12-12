const { User, Rol } = require('../models')

const LAST_ADMIN = /último administrador/

const transactionStub = { LOCK: { UPDATE: 'UPDATE' } }

describe('the last active administrator cannot be removed', () => {
  let usersService
  let adminRows

  beforeEach(() => {
    vi.resetModules()
    usersService = require('../services/users')
    adminRows = [{ id: 1 }]
    vi.spyOn(User.sequelize, 'transaction').mockImplementation(async (work) => work(transactionStub))
    vi.spyOn(Rol, 'findOne').mockResolvedValue({ id: 1 })
    vi.spyOn(User, 'findAll').mockImplementation(async () => adminRows)
    vi.spyOn(User, 'findByPk').mockResolvedValue({ id: 1, idRol: 1, status: true, email: 'a@x.com', username: 'admin1', password: 'x' })
    vi.spyOn(User, 'update').mockResolvedValue([1])
    vi.spyOn(User, 'destroy').mockResolvedValue(1)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  const profile = { firstname: 'Ana', lastname: 'Paz', username: 'admin1', email: 'a@x.com' }

  it('does not let the last admin be disabled', async () => {
    await expect(usersService.updateStatusUser(1, { status: false })).rejects.toThrow(LAST_ADMIN)
    expect(User.update).not.toHaveBeenCalled()
  })

  it('lets an admin be disabled while another active admin remains', async () => {
    adminRows = [{ id: 1 }, { id: 2 }]

    await usersService.updateStatusUser(1, { status: false })

    expect(User.update).toHaveBeenCalledWith({ status: false }, { where: { id: 1 }, transaction: transactionStub })
  })

  it('does not count a disabled admin as one that remains: only active ones are looked up', async () => {
    await usersService.updateStatusUser(1, { status: false }).catch(() => {})

    expect(User.findAll).toHaveBeenCalledWith(expect.objectContaining({
      where: { idRol: 1, status: true }
    }))
  })

  it('enabling an account needs no guard and opens no transaction', async () => {
    await usersService.updateStatusUser(1, { status: true })

    expect(User.sequelize.transaction).not.toHaveBeenCalled()
    expect(User.update).toHaveBeenCalledWith({ status: true }, { where: { id: 1 } })
  })

  it('does not let the last admin lose the role through a profile edit', async () => {
    await expect(usersService.updateUser(1, { ...profile, idRol: 2 }, 9)).rejects.toThrow(LAST_ADMIN)
    expect(User.update).not.toHaveBeenCalled()
  })

  it('does not let the last admin be disabled through a profile edit', async () => {
    await expect(usersService.updateUser(1, { ...profile, status: false }, 9)).rejects.toThrow(LAST_ADMIN)
    expect(User.update).not.toHaveBeenCalled()
  })

  it('an admin editing their own profile with the same role is not blocked, even as the only admin', async () => {
    await usersService.updateUser(1, { ...profile, idRol: 1, status: true }, 1)

    expect(User.update).toHaveBeenCalledWith(expect.any(Object), { where: { id: 1 }, transaction: transactionStub })
  })

  it('decides inside the lock, not from the earlier read: a stale "already inactive" snapshot cannot skip the guard', async () => {
    // The first read (before the transaction) says the account is inactive; by the
    // time the lock is held another request enabled it. Disabling it now removes
    // the last active admin.
    User.findByPk.mockImplementation(async (id, options) => (
      options && options.transaction
        ? { id: 1, idRol: 1, status: true }
        : { id: 1, idRol: 1, status: false, email: 'a@x.com', username: 'admin1', password: 'x' }
    ))

    await expect(usersService.updateUser(1, { ...profile, status: false }, 9)).rejects.toThrow(LAST_ADMIN)
    expect(User.update).not.toHaveBeenCalled()
  })

  it('reads the target row with the lock inside the transaction', async () => {
    adminRows = [{ id: 1 }, { id: 2 }]

    await usersService.updateUser(1, { ...profile, status: false }, 9)

    expect(User.findByPk).toHaveBeenCalledWith(1, expect.objectContaining({
      lock: 'UPDATE',
      transaction: transactionStub
    }))
  })

  it('a role change to another admin role keeps the account counted as an admin', async () => {
    await usersService.updateUser(1, { ...profile, idRol: 1 }, 9)

    expect(User.update).toHaveBeenCalled()
  })

  it('locks the admin rows inside the transaction, so two admins removing each other cannot both pass', async () => {
    adminRows = [{ id: 1 }, { id: 2 }]

    await usersService.deleteUser('1', 2).catch(() => {})

    expect(User.findAll).toHaveBeenCalledWith(expect.objectContaining({
      lock: 'UPDATE',
      transaction: transactionStub
    }))
    expect(User.destroy).toHaveBeenCalledWith({ where: { id: [1] }, transaction: transactionStub })
  })
})
