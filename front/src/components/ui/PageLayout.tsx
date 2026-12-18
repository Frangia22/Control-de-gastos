import type { ComponentProps, ReactNode } from 'react'
import { Button } from './Button'

const WIDTHS = {
  '2xl': 'max-w-2xl',
  '3xl': 'max-w-3xl',
  '4xl': 'max-w-4xl',
  '6xl': 'max-w-6xl',
  '7xl': 'max-w-7xl'
} as const

interface PageContainerProps {
  width?: keyof typeof WIDTHS
  /** Adds the 24px vertical rhythm between children; turn off when children own their spacing. */
  flow?: boolean
  children: ReactNode
  className?: string
}

/** Page wrapper: constrained width, 24px rhythm and room above the fixed bottom bar on mobile. */
export function PageContainer ({ width = '6xl', flow = true, children, className = '' }: PageContainerProps) {
  return (
    <div className={`mx-auto w-full ${WIDTHS[width]} ${flow ? 'space-y-6' : ''} overflow-x-hidden pb-24 lg:pb-6 ${className}`}>
      {children}
    </div>
  )
}

interface PageHeaderProps {
  title: string
  description?: ReactNode
  action?: ReactNode
}

/** Page title (the only h1), a short description and an optional inline action. */
export function PageHeader ({ title, description, action }: PageHeaderProps) {
  return (
    <header className='ft-page-heading flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
      <div>
        <h1 className='m-0 text-2xl font-bold tracking-tight text-ft-text dark:text-ft-text-dark sm:text-3xl'>{title}</h1>
        {description && (
          <p className='m-0 mt-2 max-w-2xl text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>{description}</p>
        )}
      </div>
      {action}
    </header>
  )
}

/** Primary page action: floats in the thumb zone above the bottom bar, inline from `lg`. */
export function FloatingAction ({ className = '', ...props }: ComponentProps<typeof Button>) {
  return (
    <Button
      type='button'
      className={`fixed inset-x-4 bottom-[calc(4rem+env(safe-area-inset-bottom)+0.75rem)] z-40 shadow-lg lg:static lg:inset-auto lg:z-auto lg:w-auto lg:shrink-0 lg:shadow-sm ${className}`}
      {...props}
    />
  )
}
