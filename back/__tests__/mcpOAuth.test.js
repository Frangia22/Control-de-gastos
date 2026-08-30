const crypto = require('crypto')
const {
  McpOAuthClient,
  McpOAuthAuthorization,
  McpOAuthToken,
  McpPendingOperation
} = require('../models')
const {
  createAuthorizationCode,
  exchangeCodeForTokens,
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

    const codeVerifier = 'test-verifier-12345678901234567890123456789012'
    const codeChallenge = crypto.createHash('sha256').update(codeVerifier).digest('base64url')
    const { code } = await createAuthorizationCode({
      idUser: 7,
      clientId: 'cursor-desktop',
      codeChallenge,
      redirectUri: 'http://localhost/callback'
    })

    const tokens = await exchangeCodeForTokens({
      code,
      codeVerifier,
      clientId: 'cursor-desktop'
    })

    expect(tokens.access_token).toBeTruthy()
    expect(McpOAuthToken.create).toHaveBeenCalledWith(expect.objectContaining({
      accessTokenHash: expect.any(String),
      idUser: 7
    }))
    expect(McpOAuthToken.create.mock.calls[0][0].accessTokenHash).toBe(hashToken(tokens.access_token))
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
