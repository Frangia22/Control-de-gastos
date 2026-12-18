import { expect, it } from 'vitest'
import { tokens } from './tokens'

it('uses the approved dashboard surfaces throughout the app', () => {
  expect(tokens.color.surface).toEqual({ light: '#ffffff', dark: '#182622' })
  expect(tokens.color.surfaceMuted).toEqual({ light: '#f5f6f2', dark: '#111b19' })
})
