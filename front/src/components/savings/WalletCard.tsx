import { Total } from '../ui/TotalVisibility'
import type { UserWallet } from '../../types/wallet'
import { formatMoney } from '../../helpers/movementFormat'
import { Card } from '../ui/Card'

function formatBalances (wallet: UserWallet) {
  const parts = (wallet.balances || [])
    .filter((entry) => Number(entry.amount) !== 0)
    .map((entry) => formatMoney(entry.amount, entry.currencyCode))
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
      aria-label={`Abrir wallet ${wallet.name}`}
      className='group w-full rounded-ft-xl text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ft-primary'
    >
      <Card className='w-full h-full p-5 transition-[border-color] duration-150 group-hover:border-ft-primary dark:group-hover:border-ft-primary-dark'>
        <div className='flex items-start justify-between gap-4'>
          <div className='min-w-0'>
            <p className='text-xs font-semibold uppercase tracking-wide text-ft-text-muted dark:text-ft-text-muted-dark'>Wallet</p>
            <h2 className='mt-1 truncate text-lg font-semibold text-ft-text dark:text-ft-text-dark'>{wallet.name}</h2>
          </div>
          <span className='grid size-9 shrink-0 place-items-center rounded-full bg-[var(--mint)] text-lg text-ft-primary dark:text-ft-primary-dark' aria-hidden='true'>→</span>
        </div>
        <p className='m-0 mt-5 break-words text-xl font-semibold tabular-nums tracking-tight text-ft-text dark:text-ft-text-dark'><Total>{formatBalances(wallet)}</Total></p>
        <div className='mt-4 border-t border-ft-border pt-3 dark:border-ft-border-dark'>
          {wallet.conversionAvailable && wallet.totalConvertedArs != null
            ? (
              <p className='m-0 text-sm font-semibold tabular-nums text-ft-success dark:text-ft-success-dark'>
                ≈ <Total>{formatMoney(wallet.totalConvertedArs, 'ARS')}</Total>
              </p>
              )
            : <p className='text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>Conversión no disponible</p>}
        </div>
      </Card>
    </button>
  )
}
