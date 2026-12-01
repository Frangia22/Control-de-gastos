import type { ReactNode } from 'react'
import { Sidebar } from './Sidebar'
import { MobileTopBar } from './MobileTopBar'
import { MobileBottomBar } from './MobileBottomBar'

interface AppShellProps {
  children: ReactNode
}

export function AppShell ({ children }: AppShellProps) {
  return (
    <div className='ft-app flex min-h-screen bg-ft-surface-muted text-ft-text dark:bg-ft-surface-muted-dark dark:text-ft-text-dark'>
      <Sidebar />
      <div className='flex min-h-screen min-w-0 flex-1 flex-col lg:pl-16'>
        <MobileTopBar />
        <main className='flex-1 overflow-x-hidden px-4 pb-20 pt-16 lg:px-6 lg:pb-6 lg:pt-6'>
          {children}
        </main>
        <MobileBottomBar />
      </div>
    </div>
  )
}
