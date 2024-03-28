export function InputText ({ label, inputId, placeholder, icon, className, value, onChange, error }) {
  return (
    <div className={className || error ? 'relative mb-6' : 'relative mb-10'}>
      <label htmlFor={label} className='block text-sm font-medium text-slate-950 dark:text-slate-50'>{label}</label>
      <input
        type='text'
        id={inputId}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className='w-full rounded-md border-gray-400 dark:border-gray-200 px-2 py-1 text-slate-950 dark:text-slate-50 placeholder:text-slate-950 dark:placeholder:text-slate-50 mb-0 shadow-sm sm:text-sm'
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
      <select name={name} value={value} onChange={onChange} id={optionLabel} className='w-full rounded-md border-gray-400 dark:border-gray-200 px-2 py-1 text-slate-950 dark:text-slate-50 placeholder:text-slate-950 dark:placeholder:text-slate-50 mb-0 shadow-sm sm:text-sm'>
        {
          (optionLabel === 'Forma de pago' || 'Estado') && <option>Seleccione</option>
        }
        {
        options.map(item =>
          <option key={item.id} value={item.id}>{item.name}</option>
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
      <input type='date' name={name} value={value} onChange={onChange} placeholder={placeholder} id={name} className='w-full rounded-md border-gray-400 dark:border-gray-200 px-2 py-1 text-slate-950 dark:text-slate-50 placeholder:text-slate-950 dark:placeholder:text-slate-50 mb-0 shadow-sm sm:text-sm' />
      {error && <span className='text-sm text-red-500/90'>* {error}</span>}
    </div>
  )
}
