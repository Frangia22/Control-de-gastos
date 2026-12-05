const { validateMovementData } = require('../helpers/validations')

const baseMovement = {
  amount: '1000',
  detail: 'Detalle de prueba',
  date: '2026-01-01',
  idWayToPay: 1
}

describe('validateMovementData', () => {
  it('rechaza detail vacío con mensaje en español', async () => {
    const errors = await validateMovementData({ ...baseMovement, detail: '' })
    expect(errors.detail).toBe('El detalle no puede estar vacío.')
  })

  it('rechaza amount no numérico con mensaje en español', async () => {
    const errors = await validateMovementData({ ...baseMovement, amount: 'abc' })
    expect(errors.amount).toBe('El monto debe ser un número.')
  })

  it('rechaza idWayToPay faltante con mensaje en español', async () => {
    const errors = await validateMovementData({ ...baseMovement, idWayToPay: '' })
    expect(errors.idWayToPay).toBe('Metodo de pago no puede estar vacío.')
  })

  it('rechaza amount cero con mensaje en español', async () => {
    const errors = await validateMovementData({ ...baseMovement, amount: '0' })
    expect(errors.amount).toBe('El monto debe ser mayor a cero.')
  })

  it('rechaza amount negativo con mensaje en español', async () => {
    const errors = await validateMovementData({ ...baseMovement, amount: '-100' })
    expect(errors.amount).toBe('El monto debe ser mayor a cero.')
  })

  it('acepta un monto numérico de más de tres dígitos', async () => {
    const errors = await validateMovementData({ ...baseMovement, amount: 163358 })
    expect(errors.amount).toBeUndefined()
  })

  it('acepta un monto chico escrito como texto', async () => {
    const errors = await validateMovementData({ ...baseMovement, amount: '50' })
    expect(errors.amount).toBeUndefined()
  })

  it('sigue rechazando un detalle de más de 120 caracteres', async () => {
    const errors = await validateMovementData({ ...baseMovement, detail: 'd'.repeat(121) })
    expect(errors.detail).toMatch(/120/)
  })

  it('sigue rechazando reference de menos de 3 caracteres', async () => {
    const errors = await validateMovementData({ ...baseMovement, reference: 'ab' })
    expect(errors.reference).toMatch(/3 y 255/)
  })

  it('acepta reference y notes de hasta 255 caracteres', async () => {
    const errors = await validateMovementData({
      ...baseMovement,
      reference: 'r'.repeat(255),
      notes: 'n'.repeat(255)
    })
    expect(errors.reference).toBeUndefined()
    expect(errors.notes).toBeUndefined()
  })

  it('rechaza notes de más de 255 caracteres', async () => {
    const errors = await validateMovementData({ ...baseMovement, notes: 'n'.repeat(256) })
    expect(errors.notes).toMatch(/255/)
  })
})
