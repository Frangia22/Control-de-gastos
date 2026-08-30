import { describe, it, expect } from 'vitest'
import '@testing-library/jest-dom/vitest'
import { formatPatSuffix } from './mcpConnectionDisplay'

describe('formatPatSuffix', () => {
  it('muestra los últimos 4 caracteres del prefijo', () => {
    expect(formatPatSuffix('ft_pat_abcd1234')).toBe('1234')
  })
})
