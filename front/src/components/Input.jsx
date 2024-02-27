export function InputText ({ label, inputId, placeholder, icon }) {
  return (
    <div className='relative mb-0'>
      <label htmlFor={label} className='block text-sm font-medium text-slate-950 dark:text-slate-50'>{label}</label>
      <input
        type='text'
        id={inputId}
        placeholder={placeholder}
        className='w-full rounded-md border-gray-200 px-2 py-1 text-slate-950 dark:text-slate-50 placeholder:text-slate-950 dark:placeholder:text-slate-50 mb-0 shadow-sm sm:text-sm'
      />
      <span className='absolute top-8 end-0 grid w-10 place-content-center place-items-center'>
        {icon}
      </span>
    </div>
  )
}
export function Dropdown ({ options, value, optionLabel, name, className }) {
  return (
    <>
      <label htmlFor={optionLabel} className='block text-sm font-medium text-slate-950 dark:text-slate-50'>{optionLabel}</label>
      <select name={name} id={optionLabel} className='w-full rounded-md border-gray-200 px-2 py-1 text-slate-950 dark:text-slate-50 placeholder:text-slate-950 dark:placeholder:text-slate-50 mb-0 shadow-sm sm:text-sm'>
        {
        options.map(item =>
          <option key={item} value={item.id}>{item.name}</option>
        )
        }
      </select>
    </>
  )
}
export function Calendar ({ name, placeholder, label }) {
  return (
    <>
      <label htmlFor={label} className='block text-sm font-medium text-slate-950 dark:text-slate-50'>{label}</label>
      <input type='date' name={name} placeholder={placeholder} id={name} className='w-full rounded-md border-gray-200 px-2 py-1 text-slate-950 dark:text-slate-50 placeholder:text-slate-950 dark:placeholder:text-slate-50 mb-0 shadow-sm sm:text-sm' />
    </>
  )
}
