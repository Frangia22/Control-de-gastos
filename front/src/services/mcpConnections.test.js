import { describe, it, expect, vi, beforeEach } from 'vitest'

describe('buildOAuthAuthorizeUrl', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.stubEnv('VITE_API_URL', 'http://localhost:4001/v1/')
  })

  it('incluye /v1/mcp/oauth/authorize (no v1mcp)', async () => {
    const { buildOAuthAuthorizeUrl } = await import('./mcpConnections')
    const url = buildOAuthAuthorizeUrl('chatgpt', 'jwt-token')
    expect(url).toMatch(/\/v1\/mcp\/oauth\/authorize\?/)
    expect(url).not.toContain('/v1mcp/')
    expect(url).toContain('client_id=chatgpt')
    expect(url).toContain('access_token=jwt-token')
  })
})
