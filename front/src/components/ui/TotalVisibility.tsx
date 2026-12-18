import { useSyncExternalStore, type ReactNode } from 'react'
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline'

const key = 'finance.hideTotals'
const listeners = new Set<() => void>()
let hidden = false
try {
  hidden = localStorage.getItem(key) === 'true'
} catch {
  // Storage may be blocked. Keep the switch usable for this session.
}

function subscribe (listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

function toggle () {
  hidden = !hidden
  try {
    localStorage.setItem(key, String(hidden))
  } catch {
    // The in-memory preference still applies.
  }
  listeners.forEach(listener => listener())
}

export function useTotalsHidden () {
  return useSyncExternalStore(subscribe, () => hidden)
}

export function Total ({ children }: { children: ReactNode }) {
  return useTotalsHidden() ? <span><span aria-hidden='true'>••••••</span><span className='sr-only'>Total oculto</span></span> : <>{children}</>
}

export function TotalVisibility () {
  const masked = useTotalsHidden()
  const Icon = masked ? EyeSlashIcon : EyeIcon
  const label = masked ? 'Mostrar totales' : 'Ocultar totales'
  return (
    <button type='button' title={label} aria-label={label} onClick={toggle}
      className='inline-flex min-h-touch min-w-touch items-center justify-center rounded-full border-0 bg-transparent p-0 text-current hover:bg-black/10 focus-visible:outline focus-visible:outline-2'>
      <Icon className='size-5' aria-hidden='true' />
    </button>
  )
}
