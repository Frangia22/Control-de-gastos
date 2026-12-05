const statusStyles = {
  Pagado: 'bg-green-100 text-green-900 dark:bg-green-900 dark:text-green-100',
  Pendiente: 'bg-amber-100 text-amber-900 dark:bg-amber-900 dark:text-amber-100',
  'No pagado': 'bg-red-100 text-red-900 dark:bg-red-900 dark:text-red-100',
  Activo: 'bg-green-100 text-green-900 dark:bg-green-900 dark:text-green-100',
  Desactivado: 'bg-red-100 text-red-900 dark:bg-red-900 dark:text-red-100'
}

function StatusPill ({ label }) {
  const style = statusStyles[label] ?? 'bg-ft-surface-muted text-ft-text dark:bg-ft-surface-muted-dark dark:text-ft-text-dark'
  return (
    <span className={`inline-flex max-w-full items-center rounded-md px-2 py-0.5 text-xs font-semibold uppercase ${style}`}>
      {label}
    </span>
  )
}

export function ButtonsTable ({ value }) {
  switch (value) {
    case 'Pagado':
    case 'Pendiente':
    case 'No pagado':
      return <StatusPill label={value} />
    case 0:
      return <StatusPill label='Desactivado' />
    case 1:
      return <StatusPill label='Activo' />
    default:
      return null
  }
}

export function Button ({ title, ariaLabel, buttonStyle, iconButton, onClick, type = 'button', disabled }) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      className={`inline-flex min-h-touch items-center justify-center gap-2 text-center text-sm ${buttonStyle ?? ''}`}
    >
      {iconButton}
      {title}
    </button>
  )
}
