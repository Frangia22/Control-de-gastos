import { MoonIcon, SunIcon } from '@heroicons/react/24/outline'
import { useTheme } from '../../theme/useTheme'

export function ThemeToggle ({ showLabel = false }: { showLabel?: boolean }) {
  const { resolvedTheme, setThemePreference } = useTheme()
  const dark = resolvedTheme === 'dark'
  const Icon = dark ? SunIcon : MoonIcon
  const label = dark ? 'Activar modo claro' : 'Activar modo oscuro'

  return (
    <button
      type='button'
      aria-label={label}
      title={label}
      onClick={() => setThemePreference(dark ? 'light' : 'dark')}
      className='flex min-h-touch min-w-touch items-center justify-center gap-3 rounded-ft-lg border-0 bg-transparent p-0 text-sm text-[var(--ft-secondary)] hover:bg-[var(--mint)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-ft-primary'
    >
      <Icon aria-hidden='true' className='size-5' />
      {showLabel && <span>{dark ? 'Modo claro' : 'Modo oscuro'}</span>}
    </button>
  )
}
