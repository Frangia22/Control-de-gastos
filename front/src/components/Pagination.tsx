interface PaginationProps {
  totalItems?: number
  totalPages: number
  currentPage: number
  onPageChange: (page: number) => void
}

function getVisiblePages (currentPage: number, totalPages: number) {
  const start = Math.max(0, Math.min(currentPage - 2, totalPages - 5))
  const end = Math.min(totalPages, start + 5)
  return Array.from({ length: end - start }, (_, index) => start + index)
}

export default function Pagination ({ totalPages, currentPage, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null

  const visiblePages = getVisiblePages(currentPage, totalPages)
  const buttonClass = 'inline-flex p-0 min-h-touch min-w-touch items-center justify-center rounded-ft-lg border text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ft-primary'

  return (
    <nav className='mt-4 border-t border-ft-border pt-4 [--nav-element-spacing-horizontal:0px] [--nav-element-spacing-vertical:0px] dark:border-ft-border-dark' aria-label='Paginación'>
      <ol className='flex w-full list-none flex-wrap items-center justify-center gap-1'>
        <li>
          <button
            type='button'
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 0}
            className={`${buttonClass} border-ft-border bg-ft-surface text-ft-text hover:bg-ft-surface-muted disabled:cursor-not-allowed disabled:opacity-40 dark:border-ft-border-dark dark:bg-ft-surface-dark dark:text-ft-text-dark dark:hover:bg-ft-surface-muted-dark`}
            aria-label='Página anterior'
          >
            ←
          </button>
        </li>

        {visiblePages.map((page) => (
          <li key={page} className={Math.abs(page - currentPage) > 1 ? 'hidden sm:block' : undefined}>
            <button
              type='button'
              onClick={() => onPageChange(page)}
              aria-current={currentPage === page ? 'page' : undefined}
              aria-label={`Página ${page + 1}`}
              className={`${buttonClass} ${currentPage === page
                ? 'border-transparent bg-[var(--mint)] text-ft-primary dark:text-ft-primary-dark'
                : 'border-ft-border bg-ft-surface text-ft-text hover:bg-ft-surface-muted dark:border-ft-border-dark dark:bg-ft-surface-dark dark:text-ft-text-dark dark:hover:bg-ft-surface-muted-dark'}`}
            >
              {page + 1}
            </button>
          </li>
        ))}

        <li>
          <button
            type='button'
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages - 1}
            className={`${buttonClass} border-ft-border bg-ft-surface text-ft-text hover:bg-ft-surface-muted disabled:cursor-not-allowed disabled:opacity-40 dark:border-ft-border-dark dark:bg-ft-surface-dark dark:text-ft-text-dark dark:hover:bg-ft-surface-muted-dark`}
            aria-label='Página siguiente'
          >
            →
          </button>
        </li>
      </ol>
    </nav>
  )
}
