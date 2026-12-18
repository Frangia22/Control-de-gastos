import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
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

  it('con un error de carga ofrece reintentar solo el total', () => {
    const onRetry = vi.fn()
    render(<MovementSummary label='Total en pesos' value='—' helper='No se pudo cargar el total.' count={0} loading={false} onRetry={onRetry} />)
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar total' }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('sin error no muestra ningún botón de reintento', () => {
    render(<MovementSummary label='Total en pesos' value='$ 1,00' helper='Acumulado' count={1} loading={false} />)
    expect(screen.queryByRole('button', { name: 'Reintentar total' })).not.toBeInTheDocument()
  })
})

it('oculta solo la cifra y recuerda la preferencia', () => {
  const view = render(<MovementSummary {...props} />)
  fireEvent.click(screen.getByRole('button', { name: 'Ocultar totales' }))
  expect(screen.queryByText(props.value)).toBeNull()
  expect(screen.getByText('3 movimientos')).toBeTruthy()
  view.unmount()
  render(<MovementSummary {...props} />)
  expect(screen.queryByText(props.value)).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Mostrar totales' }))
  expect(screen.getByText(props.value)).toBeTruthy()
})
