const express = require('express')
const { jsonParser, MCP_MAX_BODY_BYTES } = require('../helpers/mcpBodyLimit')

function listen (app) {
  return new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => resolve(server))
  })
}

describe('mcpBodyLimit', () => {
  it('responde 413 cuando el cuerpo de /v1/mcp supera 64 KB', async () => {
    const app = express()
    app.use(jsonParser)
    app.post('/v1/mcp', (req, res) => res.json({ ok: true }))
    app.post('/v1/movements', (req, res) => res.json({ ok: true }))
    const server = await listen(app)
    const { port } = server.address()
    const oversized = JSON.stringify({ note: 'x'.repeat(MCP_MAX_BODY_BYTES) })

    try {
      const blocked = await fetch(`http://127.0.0.1:${port}/v1/mcp`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: oversized
      })
      const allowedElsewhere = await fetch(`http://127.0.0.1:${port}/v1/movements`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: oversized
      })

      expect(blocked.status).toBe(413)
      const payload = await blocked.json()
      expect(payload.error).toBe('PAYLOAD_TOO_LARGE')
      expect(payload.message).toMatch(/tamaño/i)
      expect(allowedElsewhere.status).toBe(200)
    } finally {
      await new Promise((resolve) => server.close(resolve))
    }
  })
})
