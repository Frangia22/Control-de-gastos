import { ArrowDownLeftIcon, ArrowUpRightIcon, WalletIcon } from '@heroicons/react/24/outline'

const metrics = [
  { label: 'Ingresos', Icon: ArrowDownLeftIcon },
  { label: 'Egresos', Icon: ArrowUpRightIcon },
  { label: 'Ahorros', Icon: WalletIcon }
]

/** Public illustration only. Never read account data on public routes. */
export function DashboardPreview ({ compact = false, label = 'Vista previa del dashboard' }: { compact?: boolean; label?: string }) {
  return (
    <div role='img' aria-label={label + ' con montos ocultos'} className='bg-[var(--canvas)] p-4 text-left text-[var(--ink)]'>
      <div className='mb-4 text-lg font-semibold tracking-tight'>Resumen del mes</div>
      <div className={compact ? 'grid gap-2' : 'grid grid-cols-[1.2fr_1fr] gap-2'}>
        <div className='rounded-ft-xl p-4 text-white' style={{ background: 'var(--balance-surface)' }}>
          <div className='text-xs'>Balance</div>
          <div className='mt-2 text-xl font-semibold'>$ ••••</div>
        </div>
        <div className='rounded-ft-xl border border-[var(--rule)] bg-[var(--paper)] p-4'>
          <div className='text-xs'>Por pagar</div>
          <div className='mt-2 text-xl font-semibold'>$ ••••</div>
        </div>
      </div>
      <div className={compact ? 'mt-2 grid gap-2' : 'mt-2 grid grid-cols-3 gap-2'}>
        {metrics.map(({ label, Icon }) => (
          <div key={label} className='rounded-ft-xl border border-[var(--rule)] bg-[var(--paper)] p-3'>
            <Icon className={`mb-2 size-5 ${label === 'Egresos' ? 'text-[var(--debit)]' : 'text-[var(--credit)]'}`} />
            <div className='text-xs'>{label}</div>
            <div className='mt-1 text-sm font-semibold'>$ ••••</div>
          </div>
        ))}
      </div>
    </div>
  )
}
