import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { WalletCard } from './WalletCard'
import type { UserWallet } from '../../types/wallet'

const norm = (value: string | null) => (value ?? '').replace(/ /g, ' ')

const wallet = {
  id: 1,
  name: 'Lemon',
  balances: [
    { currencyCode: 'USD', amount: 1500.5 },
    { currencyCode: 'ARS', amount: 0 }
  ],
  conversionAvailable: true,
  totalConvertedArs: 1800000
} as unknown as UserWallet

afterEach(cleanup)

describe('WalletCard', () => {
  it('muestra cada saldo con su moneda en formato es-AR y omite los saldos en cero', () => {
    render(<WalletCard wallet={wallet} onSelect={() => {}} />)
    expect(norm(screen.getByRole('button').textContent)).toContain('US$ 1.500,50')
    expect(norm(screen.getByRole('button').textContent)).not.toContain('ARS')
  })

  it('muestra el total convertido en pesos', () => {
    render(<WalletCard wallet={wallet} onSelect={() => {}} />)
    expect(norm(screen.getByRole('button').textContent)).toContain('≈ $ 1.800.000,00')
  })

  it('avisa cuando la conversión no está disponible', () => {
    render(<WalletCard wallet={{ ...wallet, conversionAvailable: false } as UserWallet} onSelect={() => {}} />)
    expect(screen.getByText('Conversión no disponible')).toBeTruthy()
  })
})
