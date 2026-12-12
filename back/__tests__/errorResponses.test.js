const logger = require('../utils/winstonLogger')
const { McpPersonalAccessToken, McpOAuthClient, McpOAuthAuthorization } = require('../models')
const { describeError } = require('../helpers/publicError')
const { errorHandler } = require('../helpers/errorHandler')
const mcpPersonalAccessTokensController = require('../controllers/mcpPersonalAccessTokens')
const mcpSetupController = require('../controllers/mcpSetup')
const mcpOAuthController = require('../controllers/mcpOAuth')
const authController = require('../controllers/auth')
const authService = require('../services/auth')

const SECRET_DETAIL = 'connect ECONNREFUSED 10.0.0.5:3306 (user=root, table=Users)'

const buildRes = () => {
  const res = { statusCode: 200, body: undefined, headersSent: false }
  res.status = (code) => { res.statusCode = code; return res }
  res.json = (body) => { res.body = body; return res }
  res.send = () => res
  return res
}

beforeEach(() => {
  vi.spyOn(logger.api, 'error').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('describeError', () => {
  it('keeps the message of an error raised on purpose', () => {
    const error = Object.assign(new Error('La etiqueta es obligatoria.'), { statusCode: 400 })

    expect(describeError(error, 'create token')).toEqual({ status: 400, message: 'La etiqueta es obligatoria.' })
    expect(logger.api.error).not.toHaveBeenCalled()
  })

  it('hides the message of an unexpected error and logs it with its context', () => {
    expect(describeError(new Error(SECRET_DETAIL), 'list tokens')).toEqual({
      status: 500,
      message: 'Error interno del servidor'
    })
    expect(logger.api.error).toHaveBeenCalledWith(expect.stringContaining('list tokens'), expect.anything())
    expect(logger.api.error.mock.calls[0][0]).toContain(SECRET_DETAIL)
  })

  it('does not trust a status outside the HTTP error range', () => {
    const error = Object.assign(new Error('boom'), { statusCode: 200 })

    expect(describeError(error, 'x').status).toBe(500)
  })
})

describe('error answers do not leak internals', () => {
  const expectGeneric = (res) => {
    expect(res.statusCode).toBe(500)
    expect(JSON.stringify(res.body)).not.toContain('ECONNREFUSED')
    expect(JSON.stringify(res.body)).not.toContain('Users')
  }

  it('lists personal access tokens', async () => {
    vi.spyOn(McpPersonalAccessToken, 'findAll').mockRejectedValue(new Error(SECRET_DETAIL))
    const res = buildRes()

    await mcpPersonalAccessTokensController.listTokens({ user: { idUser: 7 } }, res)

    expectGeneric(res)
    expect(logger.api.error).toHaveBeenCalled()
  })

  it('revokes a personal access token', async () => {
    vi.spyOn(McpPersonalAccessToken, 'findOne').mockRejectedValue(new Error(SECRET_DETAIL))
    const res = buildRes()

    await mcpPersonalAccessTokensController.revokeToken({ user: { idUser: 7 }, params: { tokenId: '3' } }, res)

    expectGeneric(res)
  })

  it('creates a personal access token', async () => {
    vi.spyOn(McpPersonalAccessToken, 'create').mockRejectedValue(new Error(SECRET_DETAIL))
    const res = buildRes()

    await mcpPersonalAccessTokensController.createToken({ user: { idUser: 7 }, body: { label: 'portatil' } }, res)

    expectGeneric(res)
  })

  it('still answers an intentional 404 on revoke with its own message', async () => {
    vi.spyOn(McpPersonalAccessToken, 'findOne').mockResolvedValue(null)
    const res = buildRes()

    await mcpPersonalAccessTokensController.revokeToken({ user: { idUser: 7 }, params: { tokenId: '3' } }, res)

    expect(res.statusCode).toBe(404)
    expect(res.body.message).toBeTruthy()
  })

  it('loads the MCP setup', async () => {
    vi.spyOn(McpOAuthClient, 'findOrCreate').mockRejectedValue(new Error(SECRET_DETAIL))
    const res = buildRes()

    await mcpSetupController.setup({ protocol: 'https', get: () => 'api.example.com' }, res)

    expectGeneric(res)
  })

  it('lists the OAuth connections', async () => {
    vi.spyOn(McpOAuthAuthorization, 'findAll').mockRejectedValue(new Error(SECRET_DETAIL))
    const res = buildRes()

    await mcpOAuthController.listConnections({ user: { idUser: 7 } }, res)

    expectGeneric(res)
  })

  it('verifies a token', async () => {
    vi.spyOn(authService, 'verifyToken').mockRejectedValue(new Error(SECRET_DETAIL))
    const res = buildRes()

    await authController.verifyToken({ query: {}, headers: {} }, res)

    expect(res.statusCode).toBe(500)
    expect(JSON.stringify(res.body)).not.toContain('ECONNREFUSED')
  })
})

describe('errorHandler', () => {
  const run = (err) => {
    const res = buildRes()
    errorHandler(err, { method: 'GET', originalUrl: '/v1/anything?token=secret' }, res, vi.fn())
    return res
  }

  it('logs what went wrong when it answers a 500, without sending it', () => {
    const res = run(new Error(SECRET_DETAIL))

    expect(res.statusCode).toBe(500)
    expect(res.body).toEqual({ error: 'Error interno del servidor' })
    const [message] = logger.api.error.mock.calls[0]
    expect(message).toContain(SECRET_DETAIL)
    expect(message).toContain('GET /v1/anything')
    expect(message).not.toContain('token=secret')
  })

  it('answers a rejected origin with 403', () => {
    const res = run(Object.assign(new Error('Not allowed by CORS'), { statusCode: 403 }))

    expect(res.statusCode).toBe(403)
    expect(res.body).toEqual({ error: 'Not allowed by CORS' })
  })

  it('answers malformed JSON with a clear 400', () => {
    const res = run(Object.assign(new SyntaxError('Unexpected token } in JSON at position 5'), {
      status: 400,
      type: 'entity.parse.failed'
    }))

    expect(res.statusCode).toBe(400)
    expect(res.body).toEqual({ error: 'El cuerpo de la solicitud no es un JSON válido' })
  })

  it('answers an oversized body with 413', () => {
    const res = run(Object.assign(new Error('request entity too large'), { status: 413, type: 'entity.too.large' }))

    expect(res.statusCode).toBe(413)
    expect(res.body).toEqual({ error: 'La solicitud es demasiado grande' })
  })

  it('keeps the message of an error raised on purpose', () => {
    const res = run(Object.assign(new Error('Saldo insuficiente'), { statusCode: 400 }))

    expect(res.statusCode).toBe(400)
    expect(res.body).toEqual({ error: 'Saldo insuficiente' })
  })
})
