interface BudgetProgressBarProps {
  spent: number
  limit: number
  label: string
}

function formatMoney (value: number) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(value)
}

export function BudgetProgressBar ({ spent, limit, label }: BudgetProgressBarProps) {
  const safeLimit = limit > 0 ? limit : 1
  const percentage = Math.min((spent / safeLimit) * 100, 100)
  const remaining = limit - spent
  const isOverBudget = remaining < 0

  return (
    <div className='space-y-2'>
      <div className='flex justify-between text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
        <span>Gastado: {formatMoney(spent)}</span>
        <span>Límite: {formatMoney(limit)}</span>
      </div>
      <div
        role='progressbar'
        aria-label={`Progreso de presupuesto ${label}`}
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={spent}
        className='h-3 w-full overflow-hidden rounded-full bg-ft-surface-muted dark:bg-ft-surface-muted-dark'
      >
        <div
          className={`h-full rounded-full ${isOverBudget ? 'bg-ft-danger dark:bg-ft-danger-dark' : 'bg-ft-primary dark:bg-ft-primary-dark'}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <p className='text-sm text-ft-text dark:text-ft-text-dark'>
        {isOverBudget
          ? `Te pasaste por ${formatMoney(Math.abs(remaining))}`
          : `Te quedan ${formatMoney(remaining)} disponibles`}
      </p>
    </div>
  )
}
