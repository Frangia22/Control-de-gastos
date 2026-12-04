const { authorize, consentPath } = require('../controllers/mcpOAuth')

function mockRes () {
  const res = {
    statusCode: 200,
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
    }
  }
  return res
}

describe('mcpOAuth authorize', () => {
  const originalCors = process.env.CORS

  beforeEach(() => {
    process.env.CORS = 'http://localhost:5173'
  })

  afterEach(() => {
    process.env.CORS = originalCors
    vi.restoreAllMocks()
  })

  it('source=web no crea una autorización', async () => {
    const req = {
      user: { idUser: 7 },
      query: { client_id: 'cursor-desktop', source: 'web', approved: 'true' }
    }
    const res = mockRes()

    await authorize(req, res)

    expect(res.statusCode).toBe(400)
    expect(res.body.error).toBe('WEB_OAUTH_REMOVED')
    expect(res.redirectUrl).toBeNull()
  })

  it('sin sesión redirige al ingreso con un next relativo y sin access_token', async () => {
    const req = {
      user: null,
      query: {
        client_id: 'cursor-desktop',
        redirect_uri: 'http://127.0.0.1:8787/callback',
        code_challenge: 'abc',
        access_token: 'jwt-secreto'
      }
    }
    const res = mockRes()

    await authorize(req, res)

    expect(res.redirectUrl.startsWith('http://localhost:5173/sign-in?next=')).toBe(true)
    expect(res.redirectUrl).not.toContain('access_token')
    expect(res.redirectUrl).not.toContain('jwt-secreto')
    expect(decodeURIComponent(res.redirectUrl)).toContain('/ai-connections/consent?')
  })

  it('consentPath no copia access_token', () => {
    const path = consentPath({
      client_id: 'cursor-desktop',
      redirect_uri: 'http://127.0.0.1/callback',
      access_token: 'jwt-secreto'
    })
    expect(path).not.toContain('access_token')
    expect(path).toContain('client_id=cursor-desktop')
  })
})
