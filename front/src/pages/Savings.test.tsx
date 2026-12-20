import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { axe } from 'vitest-axe'
import { MemoryRouter } from 'react-router-dom'
import Savings from './Savings'

vi.mock('../hooks/useSavings', () => ({
  useSavings: vi.fn()
}))

vi.mock('../hooks/useCategories', () => ({
  useCategories: () => ({ categories: [] })
}))

vi.mock('../hooks/useCurrencySelector', () => ({
  useCurrencySelector: () => ({
    currencies: [{ code: 'ARS', name: 'Peso argentino' }],
    currencyCode: 'ARS',
    setCurrencyCodeDirect: vi.fn(),
    resetCurrency: vi.fn()
  })
}))

vi.mock('../services/wayToPay', () => ({
  getAllPayments: vi.fn(() => Promise.resolve([]))
}))

import { useSavings } from '../hooks/useSavings'

describe('Savings page', () => {
  afterEach(cleanup)

  beforeEach(() => {
    vi.mocked(useSavings).mockReturnValue({
      wallets: [],
      presets: [],
      selectedWallet: null,
      renameWallet: vi.fn(),
      loading: false,
      error: 'No se pudieron cargar las wallets.',
      refreshWallets: vi.fn(),
      openWallet: vi.fn(),
      closeWallet: vi.fn(),
      createWallet: vi.fn(),
      deleteWallet: vi.fn(),
      registerWalletTransaction: vi.fn(),
      transferBetweenWallets: vi.fn()
    })
  })

  it('muestra error cuando falla la carga', () => {
    render(
      <MemoryRouter>
        <Savings />
      </MemoryRouter>
    )
    expect(screen.getByRole('alert')).toHaveTextContent('No se pudieron cargar las wallets.')
  })

  it('presenta una cabecera clara con acciones principales', () => {
    render(
      <MemoryRouter>
        <Savings />
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { name: 'Ahorros' })).toBeInTheDocument()
    expect(screen.getByText(/organizá tus fondos/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Nueva wallet' })).toBeInTheDocument()
  })

  it('dentro del detalle de una wallet no flota "Nueva wallet" sobre las acciones', () => {
    vi.mocked(useSavings).mockReturnValue({
      ...vi.mocked(useSavings)(),
      error: '',
      selectedWallet: {
        id: 9,
        idUser: 1,
        name: 'Lemon',
        idWalletPreset: null,
        balances: [],
        totalConvertedArs: null,
        conversionAvailable: false,
        transactions: []
      }
    } as unknown as ReturnType<typeof useSavings>)
    render(
      <MemoryRouter>
        <Savings />
      </MemoryRouter>
    )
    expect(screen.queryByRole('button', { name: 'Nueva wallet' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Eliminar wallet' })).toBeInTheDocument()
  })

  it('confirma en una hoja, nombrando la wallet, antes de eliminarla', async () => {
    const deleteWallet = vi.fn(() => Promise.resolve())
    vi.mocked(useSavings).mockReturnValue({
      ...vi.mocked(useSavings)(),
      error: '',
      selectedWallet: {
        id: 9,
        idUser: 1,
        name: 'Lemon',
        idWalletPreset: null,
        balances: [],
        totalConvertedArs: null,
        conversionAvailable: false,
        transactions: []
      },
      deleteWallet
    } as unknown as ReturnType<typeof useSavings>)
    render(
      <MemoryRouter>
        <Savings />
      </MemoryRouter>
    )

    fireEvent.click(screen.getByRole('button', { name: 'Eliminar wallet' }))
    expect(deleteWallet).not.toHaveBeenCalled()
    expect(screen.getByRole('dialog', { name: 'Eliminar wallet' })).toHaveTextContent('¿Eliminar la wallet «Lemon»?')

    fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }))
    await waitFor(() => expect(deleteWallet).toHaveBeenCalledWith(9))
  })

  it('no tiene violaciones axe serious o critical', async () => {
    vi.mocked(useSavings).mockReturnValue({
      wallets: [],
      presets: [],
      selectedWallet: null,
      renameWallet: vi.fn(),
      loading: false,
      error: '',
      refreshWallets: vi.fn(),
      openWallet: vi.fn(),
      closeWallet: vi.fn(),
      createWallet: vi.fn(),
      deleteWallet: vi.fn(),
      registerWalletTransaction: vi.fn(),
      transferBetweenWallets: vi.fn()
    })
    const { container } = render(
      <MemoryRouter>
        <Savings />
      </MemoryRouter>
    )
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})
