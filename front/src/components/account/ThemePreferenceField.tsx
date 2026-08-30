import { useId } from 'react'
import type { ThemePreference } from '../../types/theme'
import { useTheme } from '../../theme/useTheme'

const options: Array<{ value: ThemePreference; label: string }> = [
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Oscuro' },
  { value: 'system', label: 'Sistema' }
]

export function ThemePreferenceField () {
  const baseId = useId()
  const { preference, setThemePreference } = useTheme()

  return (
    <fieldset className='rounded-ft-lg border border-ft-border p-4 dark:border-ft-border-dark'>
      <legend className='px-1 text-sm font-semibold text-ft-text dark:text-ft-text-dark'>
        Tema de la aplicación
      </legend>
      <div className='mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap'>
        {options.map((option) => (
          <label
            key={option.value}
            htmlFor={`${baseId}-${option.value}`}
            className={`flex min-h-touch cursor-pointer items-center gap-2 rounded-ft-lg border px-4 py-2 text-sm ${preference === option.value ? 'border-ft-primary bg-ft-primary/10 text-ft-primary dark:border-ft-primary-dark dark:text-ft-primary-dark' : 'border-ft-border text-ft-text dark:border-ft-border-dark dark:text-ft-text-dark'}`}
          >
            <input
              id={`${baseId}-${option.value}`}
              type='radio'
              name={`${baseId}-theme`}
              value={option.value}
              checked={preference === option.value}
              onChange={() => setThemePreference(option.value)}
              className='h-4 w-4 accent-ft-primary'
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
