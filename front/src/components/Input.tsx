import { useState, type ChangeEvent, type ReactNode } from 'react'
import { EyeIcon, EyeSlashIcon } from '../partials/Icons'

interface FieldOption {
  id: string | number
  name?: string | number
  rolName?: string
}

interface InputTextProps {
  type?: string
  label?: string
  inputId?: string
  placeholder?: string
  icon?: ReactNode
  className?: string
  value?: string | number
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void
  error?: string
  required?: boolean
  maxLength?: number
  inputMode?: 'none' | 'text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url'
  enterKeyHint?: 'enter' | 'done' | 'go' | 'next' | 'previous' | 'search' | 'send'
  autoComplete?: string
  inputClassName?: string
}

interface DropdownProps {
  options?: FieldOption[]
  value?: string | number
  optionLabel?: string
  label?: string
  name?: string
  className?: string
  onChange?: (event: ChangeEvent<HTMLSelectElement>) => void
  error?: string
  disabled?: boolean
}

interface CalendarProps {
  name: string
  placeholder?: string
  label: string
  value?: string
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void
  error?: string
}

interface PasswordProps {
  label?: string
  autoComplete?: string
  error?: string
  value?: string
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void
}

const fieldClass = 'min-h-touch w-full rounded-ft-lg border bg-ft-surface px-3 py-2.5 text-sm text-ft-text shadow-sm outline-none transition-[border-color,box-shadow] placeholder:text-ft-text-muted focus:border-ft-primary focus:ring-2 focus:ring-ft-primary/20 dark:bg-ft-surface-dark dark:text-ft-text-dark dark:placeholder:text-ft-text-muted-dark dark:focus:border-ft-primary-dark'

function FieldError ({ id, error }: { id: string; error?: string }) {
  if (!error) return null
  return <p id={id} className='mt-1.5 text-sm text-ft-danger dark:text-ft-danger-dark'>{error}</p>
}

export function InputText ({
  type = 'text',
  label,
  inputId,
  placeholder,
  icon,
  className = '',
  value = '',
  onChange,
  error,
  required,
  maxLength,
  inputMode,
  enterKeyHint,
  autoComplete,
  inputClassName = ''
}: InputTextProps) {
  const id = inputId || label?.toLowerCase().replace(/\s+/g, '-') || 'field'
  const errorId = `${id}-error`

  return (
    <div className={`space-y-2 ${className}`}>
      {label && <label htmlFor={id} className='block text-sm font-semibold text-ft-text dark:text-ft-text-dark'>{label}</label>}
      <div className='relative'>
        <input
          type={type}
          id={id}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          maxLength={maxLength}
          inputMode={inputMode}
          enterKeyHint={enterKeyHint}
          autoComplete={autoComplete}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={`${fieldClass} ${inputClassName} ${icon ? 'pr-10' : ''} ${error ? 'border-ft-danger dark:border-ft-danger-dark' : 'border-ft-border dark:border-ft-border-dark'}`}
        />
        {icon && <span className='pointer-events-none absolute inset-y-0 right-3 flex items-center'>{icon}</span>}
      </div>
      <FieldError id={errorId} error={error} />
    </div>
  )
}

export function Dropdown ({
  options = [],
  value = '',
  optionLabel,
  label,
  name,
  className = '',
  onChange,
  error,
  disabled
}: DropdownProps) {
  const resolvedLabel = optionLabel || label || 'Seleccionar'
  const id = name || resolvedLabel.toLowerCase().replace(/\s+/g, '-')
  const errorId = `${id}-error`

  return (
    <div className={`space-y-2 ${className}`}>
      <label htmlFor={id} className='block text-sm font-semibold text-ft-text dark:text-ft-text-dark'>{resolvedLabel}</label>
      <select
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`${fieldClass} ${error ? 'border-ft-danger dark:border-ft-danger-dark' : 'border-ft-border dark:border-ft-border-dark'}`}
      >
        <option value=''>Seleccione</option>
        {options.map((item) => (
          <option key={item.id} value={item.id}>{item.name ?? item.rolName}</option>
        ))}
      </select>
      <FieldError id={errorId} error={error} />
    </div>
  )
}

export function Calendar ({ name, placeholder, label, value = '', onChange, error }: CalendarProps) {
  const errorId = `${name}-error`
  return (
    <div className='space-y-2'>
      <label htmlFor={name} className='block text-sm font-semibold text-ft-text dark:text-ft-text-dark'>{label}</label>
      <input
        type='date'
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        id={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`${fieldClass} ${error ? 'border-ft-danger dark:border-ft-danger-dark' : 'border-ft-border dark:border-ft-border-dark'}`}
      />
      <FieldError id={errorId} error={error} />
    </div>
  )
}

export function Password ({ label = 'Contraseña', autoComplete, error, value = '', onChange }: PasswordProps) {
  const [showPassword, setShowPassword] = useState(false)
  return (
    <div className='space-y-2'>
      <label htmlFor='password' className='block text-sm font-semibold text-ft-text dark:text-ft-text-dark'>{label}</label>
      <div className='relative'>
        <input
          type={showPassword ? 'text' : 'password'}
          name='password'
          value={value}
          onChange={onChange}
          placeholder='********'
          id='password'
          autoComplete={autoComplete}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'password-error' : undefined}
          className={`${fieldClass} pr-12 ${error ? 'border-ft-danger dark:border-ft-danger-dark' : 'border-ft-border dark:border-ft-border-dark'}`}
        />
        <button
          type='button'
          aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          className='absolute inset-y-0 right-0 flex min-w-touch items-center justify-center rounded-r-ft-lg text-ft-text-muted hover:text-ft-text dark:text-ft-text-muted-dark dark:hover:text-ft-text-dark'
          onClick={() => setShowPassword((current) => !current)}
        >
          {showPassword ? <EyeSlashIcon /> : <EyeIcon />}
        </button>
      </div>
      <FieldError id='password-error' error={error} />
    </div>
  )
}
