const { getMcpMessage, buildErrorResponse } = require('../helpers/mcpMessages')

describe('mcpMessages', () => {
  it('devuelve mensaje en español para categoría ambigua', () => {
    expect(getMcpMessage('CATEGORY_AMBIGUOUS', 'comida')).toContain('comida')
  })

  it('devuelve mensaje para token inválido', () => {
    expect(getMcpMessage('TOKEN_INVALID')).toContain('token')
  })

  it('devuelve mensaje para operación expirada', () => {
    expect(getMcpMessage('OPERATION_EXPIRED')).toContain('expiró')
  })

  it('buildErrorResponse incluye código y mensaje', () => {
    const result = buildErrorResponse('UNAUTHORIZED')
    expect(result).toEqual({
      error: 'UNAUTHORIZED',
      message: getMcpMessage('UNAUTHORIZED')
    })
  })
})
