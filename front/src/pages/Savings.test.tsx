import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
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

  it('no tiene violaciones axe serious o critical', async () => {
    vi.mocked(useSavings).mockReturnValue({
      wallets: [],
      presets: [],
      selectedWallet: null,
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
