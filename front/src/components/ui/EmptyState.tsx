import { Link } from 'react-router-dom'
import type { EmptyStateProps } from '../../types/emptyState'
import { Button } from './Button'

export function EmptyState ({ title, description, action }: EmptyStateProps) {
  return (
    <div className='flex flex-col items-center justify-center rounded-ft-xl border border-dashed border-ft-border bg-ft-surface-muted px-6 py-10 text-center dark:border-ft-border-dark dark:bg-ft-surface-muted-dark'>
      <h2 className='m-0 text-lg font-semibold text-ft-text dark:text-ft-text-dark'>{title}</h2>
      {description && (
        <p className='m-0 mt-2 max-w-md text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>{description}</p>
      )}
      {action && (
        <div className='mt-6'>
          {action.path
            ? (
              <Link to={action.path}>
                <Button>{action.label}</Button>
              </Link>
              )
            : (
              <Button onClick={action.onClick}>{action.label}</Button>
              )}
        </div>
      )}
    </div>
  )
}
