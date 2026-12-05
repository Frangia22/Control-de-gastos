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

  it('devuelve los mensajes de corregir, borrar, presupuesto y wallet', () => {
    expect(getMcpMessage('MOVEMENT_NOT_FOUND')).toBe('No encontramos ese movimiento.')
    expect(getMcpMessage('NO_CHANGES')).toBe('Indicá al menos un dato para corregir.')
    expect(getMcpMessage('MOVEMENT_UPDATED')).toBe('Movimiento actualizado correctamente.')
    expect(getMcpMessage('MOVEMENT_DELETED')).toBe('Movimiento borrado correctamente.')
    expect(getMcpMessage('BUDGET_SAVED')).toBe('Presupuesto guardado correctamente.')
    expect(getMcpMessage('WALLET_CREATED')).toBe('Wallet creada correctamente.')
  })

  it('buildErrorResponse incluye código y mensaje', () => {
    const result = buildErrorResponse('UNAUTHORIZED')
    expect(result).toEqual({
      error: 'UNAUTHORIZED',
      message: getMcpMessage('UNAUTHORIZED')
    })
  })
})
