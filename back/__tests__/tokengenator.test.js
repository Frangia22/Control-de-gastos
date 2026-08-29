describe('tokengenator', () => {
  const originalExpires = process.env.EXPIRES_IN_TOKEN

  afterEach(() => {
    if (originalExpires === undefined) {
      delete process.env.EXPIRES_IN_TOKEN
    } else {
      process.env.EXPIRES_IN_TOKEN = originalExpires
    }
    vi.resetModules()
  })

  it('genera token con expiresIn por defecto si falta EXPIRES_IN_TOKEN', async () => {
    delete process.env.EXPIRES_IN_TOKEN
    process.env.SESSION_SECRET = 'test-secret'

    const { generateToken } = await import('../helpers/tokengenator.js')
    const token = await generateToken({
      idUser: 1,
      username: 'demo',
      rol: 'user',
      permissions: []
    })

    expect(typeof token).toBe('string')
    expect(token.split('.')).toHaveLength(3)
  })
})
