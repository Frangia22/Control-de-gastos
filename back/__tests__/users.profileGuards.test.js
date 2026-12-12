const bcrypt = require('bcryptjs')
const { User } = require('../models')

const stored = {
  id: 3,
  email: 'ana@example.com',
  username: 'anapaz',
  password: bcrypt.hashSync('Secret1!', 4)
}

const profile = {
  firstname: 'Ana',
  lastname: 'Paz',
  username: 'anapaz',
  email: 'ana@example.com'
}

describe('profile edit guards', () => {
  let usersService

  beforeEach(() => {
    vi.resetModules()
    usersService = require('../services/users')
    vi.spyOn(User, 'findByPk').mockResolvedValue(stored)
    vi.spyOn(User, 'findOne').mockResolvedValue(null)
    vi.spyOn(User, 'update').mockResolvedValue([1])
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('rejects an email that another account already uses', async () => {
    User.findOne.mockResolvedValue({ id: 9 })

    await expect(usersService.updateUser(3, { ...profile, email: 'victim@example.com', password: 'Secret1!' }, 3))
      .rejects.toMatchObject({ statusCode: 409 })
    expect(User.update).not.toHaveBeenCalled()
  })

  it('rejects a username that matches another account login', async () => {
    User.findOne.mockResolvedValue({ id: 9 })

    await expect(usersService.updateUser(3, { ...profile, username: 'victim', password: 'Secret1!' }, 3))
      .rejects.toMatchObject({ statusCode: 409 })
    expect(User.update).not.toHaveBeenCalled()
  })

  it('asks for the current password when a user changes their own email', async () => {
    await expect(usersService.updateUser(3, { ...profile, email: 'new@example.com' }, 3))
      .rejects.toMatchObject({ statusCode: 400 })
    expect(User.update).not.toHaveBeenCalled()
  })

  it('rejects a wrong current password when a user changes their own email', async () => {
    await expect(usersService.updateUser(3, { ...profile, email: 'new@example.com', password: 'Wrong1!x' }, 3))
      .rejects.toMatchObject({ statusCode: 403 })
    expect(User.update).not.toHaveBeenCalled()
  })

  it('changes the email with the right current password', async () => {
    await usersService.updateUser(3, { ...profile, email: 'new@example.com', password: 'Secret1!' }, 3)

    expect(User.update).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'new@example.com' }),
      { where: { id: 3 } }
    )
    expect(User.update.mock.calls[0][0]).not.toHaveProperty('password')
  })

  it('does not ask for a password when email and username are unchanged', async () => {
    await usersService.updateUser(3, { ...profile, firstname: 'Anita' }, 3)

    expect(User.update).toHaveBeenCalledWith(
      expect.objectContaining({ firstname: 'Anita' }),
      { where: { id: 3 } }
    )
  })

  it('lets an admin change another user email without that user password', async () => {
    await usersService.updateUser(3, { ...profile, email: 'new@example.com' }, 1)

    expect(User.update).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'new@example.com' }),
      { where: { id: 3 } }
    )
  })
})
