const {
  computeWalletBalances,
  getBalanceForCurrency,
  isWalletEmpty,
  assertSufficientBalance
} = require('../helpers/walletBalances')

describe('walletBalances', () => {
  it('calcula saldo por moneda con inicial + depósitos - retiros', () => {
    const balances = computeWalletBalances(
      [{ currencyCode: 'USD', amount: 100 }],
      [
        { type: 'deposit', currencyCode: 'USD', amount: 50 },
        { type: 'withdrawal', currencyCode: 'USD', amount: 30 }
      ]
    )

    expect(getBalanceForCurrency(balances, 'USD')).toBe(120)
  })

  it('rechaza retiro mayor al saldo disponible', () => {
    const balances = computeWalletBalances(
      [{ currencyCode: 'USD', amount: 50 }],
      []
    )

    expect(() => assertSufficientBalance(balances, 'USD', 60)).toThrow(/Saldo insuficiente/)
  })

  it('detecta wallet vacía', () => {
    expect(isWalletEmpty(computeWalletBalances([], []))).toBe(true)
    expect(isWalletEmpty(computeWalletBalances([{ currencyCode: 'ARS', amount: 10 }], []))).toBe(false)
  })
})
