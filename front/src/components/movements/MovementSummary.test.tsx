import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { MovementSummary } from './MovementSummary'

afterEach(cleanup)

const props = { label: 'Total en pesos', value: '$ 29.118,00', helper: 'Acumulado del período actual', count: 3, loading: false }

describe('MovementSummary', () => {
  it('muestra el total como cifra principal y la cantidad como dato secundario', () => {
    render(<MovementSummary {...props} />)
    const region = screen.getByRole('region', { name: 'Total en pesos' })
    expect(region).toHaveTextContent('$ 29.118,00')
    expect(region).toHaveTextContent('Acumulado del período actual')
    expect(region).toHaveTextContent('3 movimientos')
  })

  it('usa el singular con un solo movimiento', () => {
    render(<MovementSummary {...props} count={1} />)
    expect(screen.getByRole('region')).toHaveTextContent('1 movimiento')
    expect(screen.getByRole('region')).not.toHaveTextContent('1 movimientos')
  })

  it('es un solo bloque: no repite tarjetas por métrica', () => {
    const { container } = render(<MovementSummary {...props} />)
    expect(container.querySelectorAll('section')).toHaveLength(1)
  })

  it('mientras carga anuncia el estado y no muestra cifras falsas', () => {
    render(<MovementSummary {...props} loading />)
    expect(screen.getByRole('status', { name: /cargando/i })).toBeInTheDocument()
    expect(screen.queryByText('$ 29.118,00')).not.toBeInTheDocument()
  })

  it('no tiene violaciones axe', async () => {
    const { container } = render(<MovementSummary {...props} />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
