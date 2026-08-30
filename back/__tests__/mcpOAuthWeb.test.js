const { McpOAuthClient, McpOAuthAuthorization } = require('../models')
const { authorize } = require('../controllers/mcpOAuth')

function mockRes () {
  const res = {
    statusCode: 200,
    headers: {},
    body: null,
    redirectUrl: null,
    status (code) {
      this.statusCode = code
      return this
    },
    json (payload) {
      this.body = payload
      return this
    },
    redirect (url) {
      this.redirectUrl = url
      return this
    },
    setHeader (key, value) {
      this.headers[key] = value
    },
    send (html) {
      this.body = html
      return this
    }
  }
  return res
}

describe('mcpOAuth web flow', () => {
  const originalCors = process.env.CORS

  beforeEach(() => {
    process.env.CORS = 'http://localhost:5173'
  })

  afterEach(() => {
    process.env.CORS = originalCors
    vi.restoreAllMocks()
  })

  it('redirect a /ai-connections/success tras approve con source=web', async () => {
    vi.spyOn(McpOAuthClient, 'findOne').mockResolvedValue({ clientId: 'cursor-desktop', label: 'Cursor' })
    vi.spyOn(McpOAuthAuthorization, 'create').mockResolvedValue({ id: 1 })

    const req = {
      protocol: 'http',
      get: () => 'localhost:4001',
      baseUrl: '/v1/mcp/oauth',
      path: '/authorize',
      originalUrl: '/v1/mcp/oauth/authorize?client_id=cursor-desktop&source=web&approved=true',
      user: { idUser: 7 },
      query: {
        client_id: 'cursor-desktop',
        source: 'web',
        approved: 'true'
      }
    }
    const res = mockRes()

    await authorize(req, res)

    expect(res.redirectUrl).toContain('http://localhost:5173/ai-connections/success')
    expect(res.redirectUrl).toContain('client=cursor-desktop')
    expect(res.redirectUrl).toContain('status=connected')
    expect(McpOAuthAuthorization.create).toHaveBeenCalled()
  })
})
