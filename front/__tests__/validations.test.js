import { describe, it, expect } from 'vitest'
import { validateRequired } from '../src/helpers/validations.js'

describe('validations', () => {
  it('detail vacío devuelve error en español', () => {
    expect(validateRequired('', 'Detalle')).toBe('Detalle es requerido')
  })
})
