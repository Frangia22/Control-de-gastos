import { EmptyState } from '../ui/EmptyState'

interface SavingsEmptyProps {
  onCreateWallet: () => void
}

export function SavingsEmpty ({ onCreateWallet }: SavingsEmptyProps) {
  return (
    <EmptyState
      title='Todavía no tenés wallets'
      description='Creá tu primera wallet para empezar a registrar depósitos, retiros y transferencias.'
      action={{ label: 'Crear wallet', onClick: onCreateWallet }}
    />
  )
}
