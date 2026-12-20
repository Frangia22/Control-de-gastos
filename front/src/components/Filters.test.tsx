import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import Filters from './Filters'

afterEach(cleanup)

describe('Filters (tabla de desktop)', () => {
  it('habla en español y no usa una fecha de ejemplo como placeholder de búsqueda', () => {
    render(<Filters actions={false} onChange={vi.fn()} value={5} onSearchChange={vi.fn()} searchValue='' />)
    const search = screen.getByLabelText('Buscar')
    expect(search).toHaveAttribute('placeholder', 'Detalle, referencia…')
    expect(screen.queryByLabelText('Search')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Filas por página')).toBeInTheDocument()
  })
})
