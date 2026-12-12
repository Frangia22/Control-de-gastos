const crypto = require('crypto')
const {
  McpOAuthClient,
  McpOAuthAuthorization,
  McpOAuthAuthorizationCode,
  McpOAuthToken,
  McpPendingOperation
} = require('../models')
const {
  createAuthorizationCode,
  exchangeCodeForTokens,
  refreshAccessToken,
  registerOAuthClient,
  validateAccessToken,
  revokeAuthorization,
  hashToken
} = require('../services/mcpOAuth')

describe('mcpOAuth', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('intercambia code + PKCE por access token hasheado', async () => {
    vi.spyOn(McpOAuthClient, 'findOne').mockResolvedValue({
      clientId: 'cursor-desktop',
      label: 'Cursor'
    })
    vi.spyOn(McpOAuthAuthorization, 'create').mockResolvedValue({
      id: 1,
      idUser: 7,
      clientId: 'cursor-desktop'
    })
    vi.spyOn(McpOAuthAuthorization, 'findOne').mockImplementation(async ({ where }) => ({
      id: where.id,
      idUser: 7,
      status: 'active'
    }))
    vi.spyOn(McpOAuthToken, 'create').mockResolvedValue({ id: 10 })
    let storedCode = null
    vi.spyOn(McpOAuthAuthorizationCode, 'create').mockImplementation(async (row) => {
      storedCode = {
        ...row,
        usedAt: null,
        update: vi.fn(async (patch) => {
          Object.assign(storedCode, patch)
        })
      }
      return storedCode
    })
    vi.spyOn(McpOAuthAuthorizationCode, 'update').mockImplementation(async (patch, { where }) => {
      if (!storedCode || storedCode.usedAt) return [0]
      if (where.codeHash !== storedCode.codeHash) return [0]
      if (where.clientId !== storedCode.clientId) return [0]
      if (where.redirectUri !== storedCode.redirectUri) return [0]
      storedCode.usedAt = patch.usedAt
      return [1]
    })
    vi.spyOn(McpOAuthAuthorizationCode, 'findOne').mockImplementation(async ({ where }) => {
      if (!storedCode || where.codeHash !== storedCode.codeHash) return null
      return storedCode
    })

    const codeVerifier = 'test-verifier-12345678901234567890123456789012'
    const codeChallenge = crypto.createHash('sha256').update(codeVerifier).digest('base64url')
    const { code } = await createAuthorizationCode({
      idUser: 7,
      clientId: 'cursor-desktop',
      codeChallenge,
      redirectUri: 'http://localhost/callback'
    })

    await expect(exchangeCodeForTokens({
      code,
      codeVerifier,
      clientId: 'cursor-desktop',
      redirectUri: 'https://evil.example/callback'
    })).rejects.toThrow(/no son válidos/)

    const tokens = await exchangeCodeForTokens({
      code,
      codeVerifier,
      clientId: 'cursor-desktop',
      redirectUri: 'http://localhost/callback'
    })

    expect(tokens.access_token).toBeTruthy()
    expect(McpOAuthToken.create).toHaveBeenCalledWith(expect.objectContaining({
      accessTokenHash: expect.any(String),
      idUser: 7
    }))
    expect(McpOAuthToken.create.mock.calls[0][0].accessTokenHash).toBe(hashToken(tokens.access_token))

    await expect(exchangeCodeForTokens({
      code,
      codeVerifier,
      clientId: 'cursor-desktop',
      redirectUri: 'http://localhost/callback'
    })).rejects.toThrow(/no son válidos/)
  })

  it('rechaza un redirect que no es loopback ni está registrado', async () => {
    vi.spyOn(McpOAuthClient, 'findOne').mockResolvedValue({
      clientId: 'cursor-desktop',
      label: 'Cursor',
      redirectUris: ['https://chatgpt.com/connector']
    })
    const create = vi.spyOn(McpOAuthAuthorization, 'create')

    await expect(createAuthorizationCode({
      idUser: 7,
      clientId: 'cursor-desktop',
      codeChallenge: 'abc',
      redirectUri: 'https://evil.example/callback'
    })).rejects.toThrow(/no está autorizada/)
    expect(create).not.toHaveBeenCalled()
  })

  it('acepta otro puerto en un loopback registrado', async () => {
    vi.spyOn(McpOAuthClient, 'findOne').mockResolvedValue({
      clientId: 'cursor-desktop',
      redirectUris: ['http://127.0.0.1/callback']
    })
    vi.spyOn(McpOAuthAuthorization, 'create').mockResolvedValue({ id: 2, idUser: 7 })
    vi.spyOn(McpOAuthAuthorizationCode, 'create').mockResolvedValue({ id: 1 })

    const result = await createAuthorizationCode({
      idUser: 7,
      clientId: 'cursor-desktop',
      codeChallenge: 'abc',
      redirectUri: 'http://127.0.0.1:53111/callback'
    })

    expect(result.code).toBeTruthy()
  })

  it('rota el refresh token y no reutiliza el anterior', async () => {
    const stored = {
      idUser: 7,
      authorizationId: 1,
      revokedAt: null,
      update: vi.fn(async (patch) => {
        Object.assign(stored, patch)
      })
    }
    vi.spyOn(McpOAuthToken, 'findOne').mockImplementation(async ({ where }) => {
      const lookingForRevoked = where && where.revokedAt != null
      if (lookingForRevoked) return stored.revokedAt ? stored : null
      if (stored.revokedAt) return null
      return stored
    })
    vi.spyOn(McpOAuthAuthorization, 'update').mockResolvedValue([1])
    vi.spyOn(McpOAuthToken, 'create').mockResolvedValue({ id: 11 })

    const first = await refreshAccessToken({ refreshToken: 'refresh-1', clientId: 'cursor-desktop' })
    expect(first.access_token).toBeTruthy()
    expect(first.refresh_token).not.toBe('refresh-1')

    await expect(refreshAccessToken({
      refreshToken: 'refresh-1',
      clientId: 'cursor-desktop'
    })).rejects.toThrow(/no es válido/)
  })

  it('registra un cliente con redirect https', async () => {
    vi.spyOn(McpOAuthClient, 'create').mockImplementation(async (row) => row)

    const created = await registerOAuthClient({
      clientName: 'Claude',
      redirectUris: ['https://claude.ai/api/mcp/auth_callback']
    })

    expect(created.client_id).toBeTruthy()
    expect(created.client_name).toBe('Claude')
    expect(created.redirect_uris).toEqual(['https://claude.ai/api/mcp/auth_callback'])
  })

  it('rechaza token revocado', async () => {
    vi.spyOn(McpOAuthToken, 'findOne').mockResolvedValue(null)
    const result = await validateAccessToken('revoked-token')
    expect(result).toBeNull()
  })

  it('revoca authorization e invalida pendientes', async () => {
    const { sequelize } = require('../models')
    vi.spyOn(sequelize, 'transaction').mockImplementation(async (fn) => fn({}))
    vi.spyOn(McpOAuthAuthorization, 'findOne').mockResolvedValue({
      id: 3,
      idUser: 7,
      update: vi.fn().mockResolvedValue(undefined)
    })
    vi.spyOn(McpOAuthToken, 'update').mockResolvedValue([1])
    vi.spyOn(McpPendingOperation, 'update').mockResolvedValue([1])

    await revokeAuthorization(7, 3)

    expect(McpOAuthToken.update).toHaveBeenCalled()
    expect(McpPendingOperation.update).toHaveBeenCalled()
  })
})
