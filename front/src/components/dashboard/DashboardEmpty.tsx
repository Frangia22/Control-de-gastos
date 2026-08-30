import type { DashboardEmptyState } from '../../types/dashboard'
import { EmptyState } from '../ui/EmptyState'

export function DashboardEmpty ({ emptyState }: { emptyState: DashboardEmptyState }) {
  return (
    <div className='mt-6'>
      <EmptyState
        title={emptyState.title}
        description={emptyState.description}
        action={emptyState.primaryAction}
      />
    </div>
  )
}
