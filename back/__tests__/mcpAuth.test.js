const { getMcpMessage } = require('../helpers/mcpMessages')
const { mcpAuthMiddleware } = require('../helpers/mcpAuth')

describe('mcpAuth middleware', () => {
  it('rechaza request sin Bearer', async () => {
    const json = vi.fn()
    const status = vi.fn().mockReturnValue({ json })
    const req = { headers: {} }
    const res = { status }
    const next = vi.fn()

    await mcpAuthMiddleware(req, res, next)

    expect(status).toHaveBeenCalledWith(401)
    expect(json).toHaveBeenCalledWith(expect.objectContaining({
      message: getMcpMessage('UNAUTHORIZED')
    }))
    expect(next).not.toHaveBeenCalled()
  })
})
