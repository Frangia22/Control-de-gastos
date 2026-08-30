const mcpOAuthService = require('../services/mcpOAuth')
const patService = require('../services/mcpPersonalAccessTokens')
const { getMcpMessage } = require('../helpers/mcpMessages')
const { mcpAuthMiddleware } = require('../helpers/mcpAuth')

describe('mcpAuth middleware PAT', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('acepta Bearer PAT válido', async () => {
    vi.spyOn(mcpOAuthService, 'validateAccessToken').mockResolvedValue(null)
    vi.spyOn(patService, 'validatePersonalAccessToken').mockResolvedValue({
      idUser: 7,
      tokenId: 1,
      authType: 'pat'
    })

    const req = { headers: { authorization: 'Bearer ft_pat_secret' } }
    const next = vi.fn()
    const res = { status: vi.fn().mockReturnValue({ json: vi.fn() }) }

    await mcpAuthMiddleware(req, res, next)

    expect(next).toHaveBeenCalled()
    expect(req.mcpUser).toEqual({ idUser: 7 })
    expect(req.mcpAuth.authType).toBe('pat')
  })

  it('rechaza PAT inválido con mensaje en español', async () => {
    vi.spyOn(mcpOAuthService, 'validateAccessToken').mockResolvedValue(null)
    vi.spyOn(patService, 'validatePersonalAccessToken').mockResolvedValue(null)

    const json = vi.fn()
    const req = { headers: { authorization: 'Bearer ft_pat_bad' } }
    const res = { status: vi.fn().mockReturnValue({ json }) }
    const next = vi.fn()

    await mcpAuthMiddleware(req, res, next)

    expect(res.status).toHaveBeenCalledWith(401)
    expect(json).toHaveBeenCalledWith(expect.objectContaining({
      message: getMcpMessage('TOKEN_INVALID')
    }))
    expect(next).not.toHaveBeenCalled()
  })
})
