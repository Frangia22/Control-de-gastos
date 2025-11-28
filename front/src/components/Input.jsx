import { useState } from 'react'
import { EyeIcon, EyeSlashIcon } from '../partials/Icons'

export function InputText ({ type = 'text', label, inputId, placeholder, icon, className, value, onChange, error }) {
  return (
    <div className={className || error ? 'relative mb-6' : 'relative mb-10'}>
      <label htmlFor={label} className='block text-sm font-medium text-slate-950 dark:text-slate-50'>{label}</label>
      <input
        type={type}
        id={inputId}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full rounded-md px-2 py-1 text-slate-950 dark:text-slate-50 placeholder:text-slate-950 dark:placeholder:text-slate-50 mb-0 shadow-sm sm:text-sm ${error ? 'dark:border-red-400 border-red-400' : 'border-gray-400 dark:border-gray-200'}`}
      />
      <span className='absolute top-8 end-0 grid w-10 place-content-center place-items-center'>
        {icon}
      </span>
      {error && <span className='text-sm text-red-500/90'>* {error}</span>}
    </div>
  )
}
export function Dropdown ({ options, value, optionLabel, name, className, onChange, error }) {
  return (
    <div className={className || error ? 'relative mb-6' : 'relative mb-10'}>
      <label htmlFor={optionLabel} className='block text-sm font-medium text-slate-950 dark:text-slate-50'>{optionLabel}</label>
      <select name={name} value={value} onChange={onChange} id={optionLabel} className={`w-full rounded-md ${error ? 'dark:border-red-400 border-red-400' : 'border-gray-400 dark:border-gray-200'} px-2 py-1 text-slate-950 dark:text-slate-50 placeholder:text-slate-950 dark:placeholder:text-slate-50 mb-0 shadow-sm sm:text-sm`}>
        {
          (optionLabel === 'Forma de pago' || 'Estado') && <option>Seleccione</option>
        }
        {
        options.map(item =>
          <option key={item.id} value={item.id}>{item.name || item.rolName}</option>
        )
        }
      </select>
      {error && <span className='text-sm text-red-500/90'>* {error}</span>}
    </div>
  )
}
export function Calendar ({ name, placeholder, label, value, onChange, error }) {
  return (
    <div className={error ? 'relative mb-6' : 'relative mb-10'}>
      <label htmlFor={label} className='block text-sm font-medium text-slate-950 dark:text-slate-50'>{label}</label>
      <input type='date' name={name} value={value} onChange={onChange} placeholder={placeholder} id={name} className={`w-full rounded-md px-2 py-1 text-slate-950 dark:text-slate-50 placeholder:text-slate-950 dark:placeholder:text-slate-50 mb-0 shadow-sm sm:text-sm ${error ? 'dark:border-red-400 border-red-400' : 'border-gray-400 dark:border-gray-200'}`} />
      {error && <span className='text-sm text-red-500/90'>* {error}</span>}
    </div>
  )
}
export function Password ({ error, value, onChange }) {
  const [showPassword, setShowPassword] = useState(false)
  const handleToggleShowPassword = () => {
    setShowPassword(!showPassword)
  }
  return (
    <div className={error ? 'relative mb-6' : 'relative mb-10'}>
      <label htmlFor='password' className='block text-sm font-medium text-slate-950 dark:text-slate-50'>Contraseña</label>
      <div className={`relative ${error ? 'dark:border-red-400 border-red-400' : 'border-gray-400 dark:border-gray-200'}`}>
        <input type={showPassword ? 'text' : 'password'} name='password' value={value} onChange={onChange} placeholder='********' id='password' className='w-full rounded-md border-gray-400 dark:border-gray-200 px-2 py-1 text-slate-950 dark:text-slate-50 placeholder:text-slate-950 dark:placeholder:text-slate-50 mb-0 shadow-sm sm:text-sm' />
        <button type='button' className='absolute right-0 border-0 px-1 top-0 w-8 h-full bg-transparent dark:text-slate-50 dark:hover:text-slate-100 text-slate-700 hover:text-slate-900' onClick={handleToggleShowPassword}>
          {showPassword ? <EyeSlashIcon /> : <EyeIcon />}
        </button>
      </div>
      {error && <span className='text-sm text-red-500/90'>* {error}</span>}
    </div>
  )
}
