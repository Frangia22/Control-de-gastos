const { McpPersonalAccessToken } = require('../models')
const {
  createPersonalAccessToken,
  listPersonalAccessTokens,
  revokePersonalAccessToken,
  validatePersonalAccessToken,
  MAX_ACTIVE_PATS
} = require('../services/mcpPersonalAccessTokens')

describe('mcpPersonalAccessTokens', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('crea token con prefijo ft_pat_ y hash', async () => {
    vi.spyOn(McpPersonalAccessToken, 'count').mockResolvedValue(0)
    vi.spyOn(McpPersonalAccessToken, 'create').mockResolvedValue({
      id: 1,
      idUser: 7,
      label: 'Cursor local',
      tokenPrefix: 'ft_pat_abcd',
      createdAt: new Date()
    })

    const result = await createPersonalAccessToken(7, 'Cursor local')

    expect(result.token).toMatch(/^ft_pat_/)
    expect(result.label).toBe('Cursor local')
    expect(McpPersonalAccessToken.create).toHaveBeenCalledWith(expect.objectContaining({
      idUser: 7,
      tokenHash: expect.any(String),
      tokenPrefix: expect.stringMatching(/^ft_pat_/)
    }))
    expect(McpPersonalAccessToken.create.mock.calls[0][0].tokenHash).not.toBe(result.token)
  })

  it('rechaza crear más de 5 tokens activos', async () => {
    vi.spyOn(McpPersonalAccessToken, 'count').mockResolvedValue(MAX_ACTIVE_PATS)

    await expect(createPersonalAccessToken(7, 'Sexto')).rejects.toThrow(/5/)
  })

  it('rechaza etiqueta mayor a 64 caracteres', async () => {
    vi.spyOn(McpPersonalAccessToken, 'count').mockResolvedValue(0)

    await expect(createPersonalAccessToken(7, 'x'.repeat(65))).rejects.toThrow(/64/)
  })

  it('valida PAT activo y rechaza revocado', async () => {
    vi.spyOn(McpPersonalAccessToken, 'findOne')
      .mockResolvedValueOnce({
        id: 2,
        idUser: 7,
        revokedAt: null
      })
      .mockResolvedValueOnce(null)

    const valid = await validatePersonalAccessToken('ft_pat_testtoken1234567890123456789012')
    expect(valid).toEqual({ idUser: 7, tokenId: 2, authType: 'pat' })

    const invalid = await validatePersonalAccessToken('ft_pat_revoked')
    expect(invalid).toBeNull()
  })

  it('revoca token del usuario', async () => {
    const update = vi.fn().mockResolvedValue(undefined)
    vi.spyOn(McpPersonalAccessToken, 'findOne').mockResolvedValue({
      id: 3,
      idUser: 7,
      update
    })

    await revokePersonalAccessToken(7, 3)
    expect(update).toHaveBeenCalledWith({ revokedAt: expect.any(Date) })
  })

  it('lista tokens sin secreto', async () => {
    vi.spyOn(McpPersonalAccessToken, 'findAll').mockResolvedValue([
      { id: 1, label: 'A', tokenPrefix: 'ft_pat_aaaa', createdAt: new Date(), revokedAt: null }
    ])

    const list = await listPersonalAccessTokens(7)
    expect(list[0]).toMatchObject({ id: 1, label: 'A', tokenPrefix: 'ft_pat_aaaa' })
    expect(list[0].token).toBeUndefined()
  })
})
