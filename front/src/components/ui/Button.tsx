import type { ButtonHTMLAttributes, ReactNode } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'ghost' | 'destructive'
  iconOnly?: boolean
}

const variantClasses = {
  primary: 'border border-transparent bg-ft-primary text-white shadow-sm hover:bg-teal-800 dark:bg-teal-700 dark:text-white dark:hover:bg-teal-600',
  secondary: 'border border-ft-border bg-ft-surface text-ft-text shadow-sm hover:border-slate-300 hover:bg-ft-surface-muted dark:border-ft-border-dark dark:bg-ft-surface-dark dark:text-ft-text-dark dark:hover:border-slate-500 dark:hover:bg-ft-surface-muted-dark',
  ghost: 'border border-transparent text-ft-text hover:bg-ft-surface-muted dark:text-ft-text-dark dark:hover:bg-ft-surface-muted-dark',
  destructive: 'border border-transparent bg-ft-danger text-white shadow-sm hover:bg-red-700 dark:bg-red-700 dark:text-white dark:hover:bg-red-600'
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
      className={`inline-flex min-h-touch items-center justify-center gap-2 rounded-ft-lg px-4 py-2 text-sm font-semibold transition-[background-color,border-color,color,box-shadow,transform] duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ft-primary active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none ${iconOnly ? 'min-w-touch px-2' : ''} ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
