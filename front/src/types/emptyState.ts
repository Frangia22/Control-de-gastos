export interface EmptyStateAction {
  label: string
  path?: string
  onClick?: () => void
}

export interface EmptyStateProps {
  title: string
  description?: string
  action?: EmptyStateAction
}
