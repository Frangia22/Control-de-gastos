import { describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MovementFilters } from './MovementFilters'

describe('MovementFilters', () => {
  it('renderiza búsqueda y selector de filas', () => {
    const onSearchChange = vi.fn()
    const onRowsChange = vi.fn()
    render(
      <MovementFilters
        searchValue=''
        onSearchChange={onSearchChange}
        rows={5}
        onRowsChange={onRowsChange}
      />
    )
    expect(screen.getByLabelText(/Buscar/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Filas por página/i)).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText(/Buscar/i), { target: { value: 'sueldo' } })
    expect(onSearchChange).toHaveBeenCalled()
  })
})
