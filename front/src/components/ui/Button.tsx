import type { ButtonHTMLAttributes, ReactNode } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'ghost'
  iconOnly?: boolean
}

const variantClasses = {
  primary: 'bg-ft-primary text-white hover:opacity-90 dark:bg-ft-primary-dark',
  secondary: 'border border-ft-border bg-ft-surface-muted text-ft-text hover:bg-ft-surface dark:border-ft-border-dark dark:bg-ft-surface-muted-dark dark:text-ft-text-dark',
  ghost: 'text-ft-text-muted hover:bg-ft-surface-muted dark:text-ft-text-muted-dark dark:hover:bg-ft-surface-muted-dark'
}

export function Button ({
  children,
  variant = 'primary',
  iconOnly = false,
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-ft-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ft-primary min-h-touch ${iconOnly ? 'min-w-touch px-2' : ''} ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
