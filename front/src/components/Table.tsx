import { DeleteIcon, EditIcon, PauseIcon, PlayIcon } from '../partials/Icons'
import { Button, ButtonsTable } from './ButtonsTable'
import type { TableProps } from '../types/table'
import { Suspense, lazy } from 'react'
import { SkeletonTable, SkeletonTd } from './skeletons/SkeletonTable'
const Pagination = lazy(() => import('./Pagination'))
const Filters = lazy(() => import('./Filters'))
export function Table ({ title, headers, dataRow, width, actions = false, actionsUsers = false, loading, onChange, value, onDelete, onEdit, onChangeStatusUser, onSearchChange, searchValue, totalPages, currentPage, onPageChange }: TableProps) {
  const columns = headers.length + Number(actions)
  return (
    <Suspense fallback={<SkeletonTable width={width} headers={headers} actions={actions} />}>
      <div className={`${width} max-w-full overflow-x-auto rounded-ft-xl border border-ft-border bg-ft-surface p-3 dark:border-ft-border-dark dark:bg-ft-surface-dark`}>
        <h2 className='m-0 p-1 text-center text-lg font-semibold text-ft-text dark:text-ft-text-dark'>{title}</h2>
        {actions && <Filters actions={false} onChange={onChange} value={value} onSearchChange={onSearchChange} searchValue={searchValue} />}
        <table className='w-full min-w-max table-auto text-sm'>
          <thead className='bg-ft-surface-muted dark:bg-ft-surface-muted-dark'>
            <tr>
              {headers.map(item =>
                <th key={item.key} className='px-3 py-2 text-left text-xs font-medium text-ft-text dark:text-ft-text-dark'>{item.name}</th>
              )}
              {actions && <th className='px-3 py-2 text-left text-xs font-medium text-ft-text dark:text-ft-text-dark'>Acciones</th>}
            </tr>
          </thead>
          <tbody>
            {loading
              ? <tr><th className='text-center' colSpan={columns}><SkeletonTd actions={actions} headers={headers} /></th></tr>
              : dataRow && dataRow.length > 0
                ? dataRow.map((row) =>
                  <tr className='border-t border-ft-border odd:bg-ft-surface-muted/50 dark:border-ft-border-dark dark:odd:bg-ft-surface-muted-dark/50' key={row.id as number}>
                    {headers.map(header =>
                      <td className='px-3 py-2 text-xs text-ft-text dark:text-ft-text-dark' key={header.key}>
                        {header.key === 'amount'
                          ? `$ ${row[header.key]}`
                          : header.key === 'date'
                            ? `${(row.date as string).slice(0, 10)}`
                            : header.key === 'Permissions'
                              ? (row.Permissions as Array<{ name: string }>).map(permission => permission.name).join(', ')
                              : header.key === 'status'
                                ? (
                                  <ButtonsTable value={row[header.key]} />
                                  )
                                : (row[header.key] as React.ReactNode)}
                      </td>
                    )}
                    {actions && (
                      <td className='flex gap-4 text-xs text-ft-text-muted dark:text-ft-text-muted-dark'>
                        {actionsUsers
                          ? <Button disabled={false} title={undefined} ariaLabel={row.status === 0 ? 'Activar usuario' : 'Desactivar usuario'} buttonStyle='bg-transparent border-transparent w-auto my-0' onClick={() => onChangeStatusUser?.(row.id as number, row.status as number)} iconButton={row.status === 0 ? <PlayIcon classIcon='hover:stroke-ft-primary dark:hover:stroke-ft-primary-dark w-4 h-4' /> : <PauseIcon classIcon='hover:stroke-ft-danger dark:hover:stroke-ft-danger-dark w-4 h-4' />} />
                          : <Button disabled={false} title={undefined} ariaLabel='Editar' buttonStyle='bg-transparent border-transparent w-auto my-0' onClick={() => onEdit(row.id as number)} iconButton={<EditIcon classIcon='hover:stroke-ft-primary dark:hover:stroke-ft-primary-dark w-4 h-4' />} />}
                        <Button disabled={false} title={undefined} ariaLabel='Eliminar' buttonStyle='bg-transparent border-transparent w-auto my-0' onClick={() => onDelete(row.id as number)} iconButton={<DeleteIcon classIcon='hover:stroke-ft-danger dark:hover:stroke-ft-danger-dark w-4 h-4' />} />
                      </td>
                    )}
                  </tr>
                )
                : <tr><td className='text-center mx-auto' colSpan={columns}>No hay registros</td></tr>}
          </tbody>
        </table>
        {actions && <Pagination totalPages={totalPages} currentPage={currentPage} onPageChange={onPageChange} />}
      </div>
    </Suspense>
  )
}
