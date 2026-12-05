import { useRef, type ReactNode } from 'react'
import { ButtonsTable } from '../ButtonsTable'
import { Button } from '../ui/Button'
import { Table } from '../Table'
import { ModalView } from '../Modal'
import { Card } from '../ui/Card'
import { EmptyState } from '../ui/EmptyState'
import { RowsSkeleton } from '../ui/RowsSkeleton'
import { MovementFilters } from './MovementFilters'
import type { MovementHeader } from './movementConfig'
import Pagination from '../Pagination'

function formatAmount (amount: unknown) {
  const numericAmount = Number(amount)
  return Number.isFinite(numericAmount)
    ? numericAmount.toLocaleString('es-AR', { style: 'currency', currency: 'ARS' })
    : String(amount ?? '')
}

interface MovementListProps {
  title: string
  headers: MovementHeader[]
  dataRow: Array<Record<string, unknown>>
  loading: boolean
  searchValue: string
  onSearchChange: (event: React.ChangeEvent<HTMLInputElement>) => void
  rows: number
  onRowsChange: (event: React.ChangeEvent<HTMLSelectElement>) => void
  totalPages: number
  currentPage: number
  onPageChange: (page: number) => void
  canEdit: boolean
  onEdit: (id: number) => void
  onDelete: (id: number) => void
  mobileIcon: ReactNode
  iconBgClass: string
  showStatusInDetail: boolean
  detailVisible: boolean
  detailAmount: string | number
  detailLabel: string
  detailDate: string
  detailWayToPay: string
  detailStatus?: string
  onViewDetail: (item: Record<string, unknown>) => void
  onCloseDetail: () => void
  onClearSearch?: () => void
  onDetailEdit?: () => void
  onDetailDelete?: () => void
}

export function MovementList ({
  title,
  headers,
  dataRow,
  loading,
  searchValue,
  onSearchChange,
  rows,
  onRowsChange,
  totalPages,
  currentPage,
  onPageChange,
  canEdit,
  onEdit,
  onDelete,
  mobileIcon,
  iconBgClass,
  showStatusInDetail,
  detailVisible,
  detailAmount,
  detailLabel,
  detailDate,
  detailWayToPay,
  detailStatus,
  onViewDetail,
  onCloseDetail,
  onClearSearch,
  onDetailEdit,
  onDetailDelete
}: MovementListProps) {
  const hasSearch = searchValue.trim() !== ''
  // Once the user has typed a search the filters must never unmount, even if the field is
  // cleared while the previous (empty) result set is still on screen.
  const everSearched = useRef(false)
  if (hasSearch) everSearched.current = true

  if (!loading && dataRow.length === 0 && !everSearched.current) {
    return (
      <EmptyState
        title={`No hay ${title.toLowerCase()} registrados`}
        description='Usá el botón de arriba para agregar el primero.'
      />
    )
  }

  const resultsLabel = dataRow.length === 1 ? '1 movimiento' : `${dataRow.length} movimientos`

  return (
    <>
      <div className='hidden lg:block'>
        <Table
          title={title}
          width='w-full'
          actions={canEdit}
          onChange={onRowsChange}
          onSearchChange={onSearchChange}
          searchValue={searchValue}
          onDelete={onDelete}
          onEdit={onEdit}
          value={rows}
          headers={headers}
          dataRow={dataRow}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={onPageChange}
          loading={loading}
        />
      </div>

      <div className='lg:hidden'>
        <Card className='overflow-hidden p-0'>
          <div className='border-b border-ft-border px-4 py-3 dark:border-ft-border-dark'>
            <h2 className='m-0 text-lg font-semibold text-ft-text dark:text-ft-text-dark'>{title}</h2>
          </div>
          <div className='px-4 pt-4'>
            <MovementFilters
              searchValue={searchValue}
              onSearchChange={onSearchChange}
              rows={rows}
              onRowsChange={onRowsChange}
              showRowsSelector={false}
            />
          </div>
          <p role='status' aria-label='Resultados' className='sr-only'>
            {loading ? 'Cargando movimientos' : resultsLabel}
          </p>
          {loading
            ? <RowsSkeleton rows={rows} label={`Cargando ${title.toLowerCase()}`} />
            : dataRow.length === 0
              ? (
                <div className='px-4 py-8 text-center'>
                  <p className='m-0 text-sm font-medium text-ft-text dark:text-ft-text-dark'>
                    {hasSearch ? `Sin resultados para «${searchValue.trim()}»` : `No hay ${title.toLowerCase()} registrados`}
                  </p>
                  <p className='m-0 mt-1 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
                    {hasSearch ? 'Probá con otro detalle o referencia.' : 'Usá el botón de arriba para agregar el primero.'}
                  </p>
                  {hasSearch && onClearSearch && (
                    <Button type='button' variant='secondary' className='mt-4' onClick={onClearSearch}>
                      Limpiar búsqueda
                    </Button>
                  )}
                </div>
                )
              : (
              <ul className='divide-y divide-ft-border dark:divide-ft-border-dark [&>li]:list-none'>
                {dataRow.map((item) => (
                  <li key={String(item.id)}>
                    <button
                      type='button'
                      className='flex min-h-touch w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-ft-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-ft-primary dark:hover:bg-ft-surface-muted-dark'
                      onClick={() => onViewDetail(item)}
                    >
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-ft-lg ${iconBgClass}`}>
                        {mobileIcon}
                      </span>
                      <span className='min-w-0 flex-1'>
                        <span className='block truncate font-medium text-ft-text dark:text-ft-text-dark'>{String(item.detail ?? '')}</span>
                        <span className='text-xs text-ft-text-muted dark:text-ft-text-muted-dark'>{String(item.date ?? '').slice(0, 10)}</span>
                      </span>
                      <span className='shrink-0 text-sm font-semibold text-ft-text dark:text-ft-text-dark'>
                        {formatAmount(item.amount)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
                )}
          <div className='px-4 pb-4'>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={onPageChange}
            />
          </div>
        </Card>

        <ModalView header='Operación' open={detailVisible} onClose={onCloseDetail}>
          <div className='flex flex-col gap-2 text-ft-text dark:text-ft-text-dark [&>p]:m-0'>
            <p>Monto: <strong>{formatAmount(detailAmount)}</strong></p>
            <p>Detalle: <strong>{detailLabel}</strong></p>
            <p>Fecha: <strong>{detailDate.slice(0, 10)}</strong></p>
            <p>Forma de pago: <strong>{detailWayToPay}</strong></p>
            {showStatusInDetail && detailStatus && (
              <p className='flex items-center gap-2'>Estado: <ButtonsTable value={detailStatus} /></p>
            )}
            {canEdit && onDetailEdit && onDetailDelete && (
              <div className='mt-4 flex gap-3'>
                <Button type='button' onClick={onDetailEdit}>Editar</Button>
                <Button type='button' variant='destructive' onClick={onDetailDelete}>Eliminar</Button>
              </div>
            )}
          </div>
        </ModalView>
      </div>
    </>
  )
}
