import type { UserWallet } from '../../types/wallet'
import { Card } from '../ui/Card'

function formatBalances (wallet: UserWallet) {
  const parts = (wallet.balances || [])
    .filter((entry) => Number(entry.amount) !== 0)
    .map((entry) => `${entry.currencyCode} ${Number(entry.amount).toLocaleString('es-AR')}`)
  return parts.join(' · ') || 'Sin saldo'
}

interface WalletCardProps {
  wallet: UserWallet
  onSelect: (walletId: number) => void
}

export function WalletCard ({ wallet, onSelect }: WalletCardProps) {
  return (
    <button
      type='button'
      onClick={() => onSelect(wallet.id)}
      className='w-full text-left'
    >
      <Card className='p-4 transition-colors hover:border-ft-primary dark:hover:border-ft-primary-dark'>
        <h2 className='text-lg font-semibold text-ft-text dark:text-ft-text-dark'>{wallet.name}</h2>
        <p className='mt-2 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>{formatBalances(wallet)}</p>
        {wallet.conversionAvailable && wallet.totalConvertedArs != null && (
          <p className='mt-2 text-sm font-medium text-ft-success dark:text-ft-success-dark'>
            Total ≈ $ {wallet.totalConvertedArs.toLocaleString('es-AR')} ARS
          </p>
        )}
      </Card>
    </button>
  )
}
