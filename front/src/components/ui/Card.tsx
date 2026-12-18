import type { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
}

export function Card ({ children, className = '' }: CardProps) {
  return (
    <div
      className={`ft-panel rounded-ft-xl border border-ft-border bg-ft-surface p-4 dark:border-ft-border-dark dark:bg-ft-surface-dark ${className}`}
    >
      {children}
    </div>
  )
}
