import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { Card } from './Card'

afterEach(cleanup)

describe('Card', () => {
  it('se separa con un borde fino y sin sombra decorativa (regla Border-Only)', () => {
    render(<Card>Contenido</Card>)
    const card = screen.getByText('Contenido')
    expect(card.className).toContain('border')
    expect(card.className).not.toMatch(/(^|\s)shadow/)
  })
})
