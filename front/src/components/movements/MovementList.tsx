import { useRef, useState, type ReactNode } from 'react'
import { ButtonsTable } from '../ButtonsTable'
import { Button } from '../ui/Button'
import { Table } from '../Table'
import { ModalView } from '../Modal'
import { Card } from '../ui/Card'
import { EmptyState } from '../ui/EmptyState'
import { RowsSkeleton } from '../ui/RowsSkeleton'
import { MovementFilters } from './MovementFilters'
import type { MovementHeader, MovementType } from './movementConfig'
import Pagination from '../Pagination'
import { formatMoney, groupByDay } from '../../helpers/movementFormat'

function formatDate (iso: string): string {
  const [year, month, day] = String(iso).slice(0, 10).split('-')
  return year && month && day ? `${day}/${month}/${year}` : String(iso)
}

function DetailRow ({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className='flex items-center justify-between gap-4 py-3'>
      <dt className='m-0 p-0 text-ft-text-muted dark:text-ft-text-muted-dark'>{label}</dt>
      <dd className='m-0 min-w-0 p-0 text-right font-medium text-ft-text dark:text-ft-text-dark'>{children}</dd>
    </div>
  )
}

interface PendingDelete {
  detail: string
  amount: unknown
  currencyCode: string
  run: () => void
}

const amountTone: Record<MovementType, string> = {
  income: 'text-green-700 dark:text-green-400',
  expense: 'text-ft-text dark:text-ft-text-dark'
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
  movementType: MovementType
  showStatusInDetail: boolean
  detailVisible: boolean
  detailAmount: string | number
  detailCurrency?: string
  detailLabel: string
  detailDate: string
  detailWayToPay: string
  detailStatus?: string
  onViewDetail: (item: Record<string, unknown>) => void
  onCloseDetail: () => void
  onClearSearch?: () => void
  highlightedIds?: number[]
  dialogError?: string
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
  movementType,
  showStatusInDetail,
  detailVisible,
  detailAmount,
  detailCurrency = 'ARS',
  detailLabel,
  detailDate,
  detailWayToPay,
  detailStatus,
  onViewDetail,
  onCloseDetail,
  onClearSearch,
  highlightedIds = [],
  dialogError,
  onDetailEdit,
  onDetailDelete
}: MovementListProps) {
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null)
  const requestDeleteRow = (id: number) => {
    const row = dataRow.find((item) => Number(item.id) === id)
    setPendingDelete({
      detail: String(row?.detail ?? ''),
      amount: row?.amount,
      currencyCode: String(row?.currencyCode ?? 'ARS'),
      run: () => onDelete(id)
    })
  }
  const requestDeleteDetail = () => {
    if (!onDetailDelete) return
    setPendingDelete({ detail: detailLabel, amount: detailAmount, currencyCode: detailCurrency, run: onDetailDelete })
  }
  const confirmDelete = () => {
    const action = pendingDelete
    setPendingDelete(null)
    action?.run()
  }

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
          onDelete={requestDeleteRow}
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
          <h2 className='sr-only'>{`Listado de ${title.toLowerCase()}`}</h2>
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
              <div>
                {groupByDay(dataRow).map((group) => (
                  <section key={group.key} aria-label={group.label}>
                    <h3 className='m-0 border-b border-ft-border bg-ft-surface-muted px-4 py-2 text-xs font-semibold text-ft-text-muted dark:border-ft-border-dark dark:bg-ft-surface-muted-dark dark:text-ft-text-muted-dark'>
                      {group.label}
                    </h3>
                    <ul className='m-0 divide-y divide-ft-border p-0 dark:divide-ft-border-dark [&>li]:list-none'>
                      {group.items.map((item) => {
                        const wayToPay = String(item['WayToPay.name'] ?? '')
                        return (
                          <li key={String(item.id)} className='m-0 p-0'>
                            <button
                              type='button'
                              data-highlighted={highlightedIds.includes(Number(item.id)) ? 'true' : undefined}
                              className='flex min-h-touch w-full items-center gap-3 px-4 py-3 text-left transition-colors data-[highlighted=true]:bg-ft-primary/10 hover:bg-ft-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-ft-primary dark:hover:bg-ft-surface-muted-dark'
                              onClick={() => onViewDetail(item)}
                            >
                              <span className='min-w-0 flex-1'>
                                <span className='block truncate font-medium text-ft-text dark:text-ft-text-dark'>{String(item.detail ?? '')}</span>
                                {highlightedIds.includes(Number(item.id)) && <span className='sr-only'>Recién guardado</span>}
                                <span className='mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ft-text-muted dark:text-ft-text-muted-dark'>
                                  {wayToPay && <span>{wayToPay}</span>}
                                  {showStatusInDetail && Boolean(item.status) && <ButtonsTable value={String(item.status)} />}
                                </span>
                              </span>
                              <span className={`shrink-0 text-base font-semibold tabular-nums ${amountTone[movementType]}`}>
                                {formatMoney(item.amount, String(item.currencyCode ?? 'ARS'), movementType)}
                              </span>
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  </section>
                ))}
              </div>
                )}
          <div className='px-4 pb-4'>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={onPageChange}
            />
          </div>
        </Card>

        <ModalView
          header='Operación'
          open={detailVisible}
          onClose={onCloseDetail}
          footer={canEdit && onDetailEdit && onDetailDelete
            ? (
              <div className='flex flex-col gap-2'>
                <Button type='button' className='w-full' onClick={onDetailEdit}>Editar</Button>
                <Button type='button' variant='ghost' className='w-full !text-ft-danger dark:!text-ft-danger-dark' onClick={requestDeleteDetail}>Eliminar</Button>
              </div>
              )
            : undefined}
        >
          {dialogError && (
            <p role='alert' className='m-0 mb-4 rounded-ft-lg border border-ft-danger/30 bg-ft-danger/10 px-3 py-2 text-sm text-ft-text dark:text-ft-text-dark'>{dialogError}</p>
          )}
          <p data-testid='detail-amount' className='m-0 text-3xl font-semibold tabular-nums tracking-tight text-ft-text dark:text-ft-text-dark'>
            {formatMoney(detailAmount, detailCurrency, movementType)}
          </p>
          <dl className='m-0 mt-5 divide-y divide-ft-border text-sm dark:divide-ft-border-dark'>
            <DetailRow label='Detalle'>{detailLabel}</DetailRow>
            <DetailRow label='Fecha'><span className='tabular-nums'>{formatDate(detailDate)}</span></DetailRow>
            <DetailRow label='Forma de pago'>{detailWayToPay}</DetailRow>
            {showStatusInDetail && detailStatus && (
              <DetailRow label='Estado'><ButtonsTable value={detailStatus} /></DetailRow>
            )}
          </dl>
        </ModalView>
      </div>

      <ModalView
        header='Eliminar movimiento'
        describedBy='delete-confirm-description'
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        footer={(
          <div className='flex flex-col-reverse gap-3 sm:flex-row sm:justify-end'>
            <Button type='button' variant='secondary' className='w-full sm:w-auto' data-autofocus onClick={() => setPendingDelete(null)}>Cancelar</Button>
            <Button type='button' variant='destructive' className='w-full sm:w-auto' onClick={confirmDelete}>Eliminar</Button>
          </div>
        )}
      >
        <p id='delete-confirm-description' className='m-0 text-sm leading-6 text-ft-text dark:text-ft-text-dark'>
          {pendingDelete
            ? `¿Eliminar «${pendingDelete.detail}» por ${formatMoney(pendingDelete.amount, pendingDelete.currencyCode)}? No se puede deshacer.`
            : ''}
        </p>
      </ModalView>
    </>
  )
}
