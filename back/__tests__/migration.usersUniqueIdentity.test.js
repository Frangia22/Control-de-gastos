const migration = require('../migrations/20261212000001-add-unique-users-email-username')

const makeQueryInterface = ({ duplicates = {} } = {}) => ({
  sequelize: {
    query: vi.fn(async (sql) => {
      if (sql.includes('GROUP BY email')) return [duplicates.email || [], undefined]
      if (sql.includes('GROUP BY username')) return [duplicates.username || [], undefined]
      return [[], undefined]
    }),
    QueryTypes: { SELECT: 'SELECT' }
  },
  addIndex: vi.fn().mockResolvedValue(),
  removeIndex: vi.fn().mockResolvedValue()
})

describe('migration: unique Users email and username', () => {
  it('adds a unique index for each when nobody is repeated', async () => {
    const queryInterface = makeQueryInterface()

    await migration.up(queryInterface)

    expect(queryInterface.addIndex).toHaveBeenCalledWith('Users', ['email'], {
      name: 'users_email_unique',
      unique: true
    })
    expect(queryInterface.addIndex).toHaveBeenCalledWith('Users', ['username'], {
      name: 'users_username_unique',
      unique: true
    })
  })

  it('stops before touching anything and names the repeated accounts by id, never their emails', async () => {
    const queryInterface = makeQueryInterface({
      duplicates: { email: [{ ids: '3,9' }], username: [{ ids: '4,5,6' }] }
    })

    const error = await migration.up(queryInterface).catch((caught) => caught)

    expect(error).toBeInstanceOf(Error)
    expect(error.message).toContain('email')
    expect(error.message).toContain('3,9')
    expect(error.message).toContain('username')
    expect(error.message).toContain('4,5,6')
    expect(queryInterface.addIndex).not.toHaveBeenCalled()
    for (const [sql] of queryInterface.sequelize.query.mock.calls) {
      expect(sql).not.toMatch(/DELETE|UPDATE|DROP/i)
    }
  })

  it('removes both indexes on the way down', async () => {
    const queryInterface = makeQueryInterface()

    await migration.down(queryInterface)

    expect(queryInterface.removeIndex).toHaveBeenCalledWith('Users', 'users_email_unique')
    expect(queryInterface.removeIndex).toHaveBeenCalledWith('Users', 'users_username_unique')
  })
})
