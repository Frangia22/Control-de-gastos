import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { FloatingAction, PageContainer, PageHeader } from './PageLayout'

afterEach(cleanup)

describe('PageContainer', () => {
  it('reserva espacio bajo el contenido para que la barra inferior no lo tape en mobile', () => {
    render(<PageContainer><p>Contenido</p></PageContainer>)
    const container = screen.getByText('Contenido').parentElement as HTMLElement
    expect(container.className).toContain('pb-24')
    expect(container.className).toContain('lg:pb-6')
    expect(container.className).toContain('max-w-6xl')
  })

  it('permite elegir un ancho más angosto para páginas de formularios', () => {
    render(<PageContainer width='3xl'><p>Contenido</p></PageContainer>)
    expect((screen.getByText('Contenido').parentElement as HTMLElement).className).toContain('max-w-3xl')
  })
})

describe('PageHeader', () => {
  it('muestra un único h1 con la descripción', () => {
    render(<PageHeader title='Ahorros' description='Tus fondos por moneda.' />)
    expect(screen.getByRole('heading', { level: 1, name: 'Ahorros' })).toBeTruthy()
    expect(screen.getByText('Tus fondos por moneda.')).toBeTruthy()
  })

  it('renderiza la acción principal junto al título', () => {
    render(<PageHeader title='Ahorros' action={<button type='button'>Nueva wallet</button>} />)
    expect(screen.getByRole('button', { name: 'Nueva wallet' })).toBeTruthy()
  })
})

describe('FloatingAction', () => {
  it('queda fija sobre la barra inferior en mobile y en línea desde lg', () => {
    render(<FloatingAction onClick={() => {}}>Nueva wallet</FloatingAction>)
    const button = screen.getByRole('button', { name: 'Nueva wallet' })
    expect(button.className).toContain('fixed')
    expect(button.className).toContain('bottom-[calc(4rem+env(safe-area-inset-bottom)+0.75rem)]')
    expect(button.className).toContain('lg:static')
  })
})
