import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

describe('conexión OAuth desde la web', () => {
  it('no arma un authorize hacia localhost ni pone el JWT en la query', () => {
    const source = readFileSync(join(process.cwd(), 'src/services/mcpConnections.js'), 'utf8')
    expect(source).not.toContain('localhost:8787')
    expect(source).not.toContain('access_token')
    expect(source).not.toContain('web-flow-placeholder')
  })
})
