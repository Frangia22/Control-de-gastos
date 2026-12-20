import { useTotalsHidden } from '../ui/TotalVisibility'
import { formatMoney } from '../../helpers/movementFormat'

interface BudgetProgressBarProps {
  spent: number
  limit: number
  label: string
}

const formatWholeArs = (value: number) => formatMoney(value, 'ARS', undefined, { whole: true })

export function BudgetProgressBar ({ spent, limit, label }: BudgetProgressBarProps) {
  const hidden = useTotalsHidden()
  const displayTotal = (amount: number) => hidden ? '••••••' : formatWholeArs(amount)
  const safeLimit = limit > 0 ? limit : 1
  const percentage = Math.min((spent / safeLimit) * 100, 100)
  const remaining = limit - spent
  const isOverBudget = remaining < 0

  return (
    <div className='space-y-2'>
      <div className='flex flex-wrap justify-between gap-2 tabular-nums text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
        <span>Gastado: {displayTotal(spent)}</span>
        <span>Límite: {formatWholeArs(limit)}</span>
      </div>
      <div
        role='progressbar'
        aria-label={`Progreso de presupuesto ${label}`}
        aria-valuemin={0}
        aria-valuemax={hidden ? 100 : limit}
        aria-valuenow={hidden ? percentage : spent}
        className='h-2 w-full overflow-hidden rounded-full bg-ft-surface-muted dark:bg-ft-surface-muted-dark'
      >
        <div
          className={`h-full rounded-full ${isOverBudget ? 'bg-ft-danger dark:bg-ft-danger-dark' : 'bg-ft-primary dark:bg-ft-primary-dark'}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <p className={`m-0 text-sm font-semibold tabular-nums ${isOverBudget ? 'text-ft-danger dark:text-ft-danger-dark' : 'text-ft-text dark:text-ft-text-dark'}`}>
        {isOverBudget
          ? `Te pasaste por ${displayTotal(Math.abs(remaining))}`
          : `Te quedan ${displayTotal(remaining)} disponibles`}
      </p>
    </div>
  )
}
