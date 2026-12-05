import { DeleteIcon, EditIcon, PauseIcon, PlayIcon } from '../partials/Icons'
import { Button, ButtonsTable } from './ButtonsTable'
import { Suspense, lazy } from 'react'
import { SkeletonTable, SkeletonTd } from './skeletons/SkeletonTable'
const Pagination = lazy(() => import('./Pagination'))
const Filters = lazy(() => import('./Filters'))
export function Table ({ title, headers, dataRow, width, actions = false, actionsUsers = false, loading, onChange, value, onDelete, onEdit, onChangeStatusUser, onSearchChange, searchValue, totalPages, currentPage, onPageChange }) {
  const handleDeleteClick = (id) => {
    onDelete(id)
  }
  const handleEdit = (id) => {
    onEdit(id)
  }
  const handleChangeStatusUser = (id, status) => {
    onChangeStatusUser(id, status)
  }
  return (
    <Suspense fallback={<SkeletonTable width={width} headers={headers} actions={actions} />}>
      <div className={`${width} max-w-full overflow-x-auto rounded-ft-xl border border-ft-border bg-ft-surface p-3 dark:border-ft-border-dark dark:bg-ft-surface-dark`}>
        <h2 className='m-0 p-1 text-center text-lg font-semibold text-ft-text dark:text-ft-text-dark'>{title}</h2>
        {actions && <Filters onChange={onChange} value={value} onSearchChange={onSearchChange} searchValue={searchValue} />}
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
              ? <tr><th className='text-center' colSpan={5} rowSpan={5}><SkeletonTd actions headers={headers} /></th></tr>
              : dataRow && dataRow.length > 0
                ? dataRow.map((row) =>
                  <tr className='border-t border-ft-border odd:bg-ft-surface-muted/50 dark:border-ft-border-dark dark:odd:bg-ft-surface-muted-dark/50' key={row.id}>
                    {headers.map(header =>
                      <td className='px-3 py-2 text-xs text-ft-text dark:text-ft-text-dark' key={header.key}>
                        {header.key === 'amount'
                          ? `$ ${row[header.key]}`
                          : header.key === 'date'
                            ? `${row[header.key].slice(0, 10)}`
                            : header.key === 'Permissions'
                              // ? <ul className='mb-0 marker:text-green-400'>{row[header.key].map(permission => <li className='mb-0 text-sm' key={Math.random(0, 8)}>{permission.name}</li>)}</ul>
                              ? row[header.key].map(permission => permission.name).join(', ')
                              : header.key === 'status'
                                ? (
                                  <ButtonsTable value={row[header.key]} />
                                  )
                                : (row[header.key])}
                      </td>
                    )}
                    {actions && (
                      <td className='flex gap-4 text-xs text-slate-950 dark:text-slate-100'>
                        {actionsUsers
                          ? <Button ariaLabel={row.status === 0 ? 'Activar usuario' : 'Desactivar usuario'} buttonStyle='bg-transparent border-transparent w-auto my-0' onClick={() => handleChangeStatusUser(row.id, row.status)} iconButton={row.status === 0 ? <PlayIcon classIcon='hover:stroke-green-500/90 hover:scale-125 w-4 h-4' /> : <PauseIcon classIcon='hover:stroke-red-500/90 hover:scale-125 w-4 h-4' />} />
                          : <Button ariaLabel='Editar' buttonStyle='bg-transparent border-transparent w-auto my-0' onClick={() => handleEdit(row.id)} iconButton={<EditIcon classIcon='hover:stroke-green-500/90 hover:scale-125 w-4 h-4' />} />}
                        <Button ariaLabel='Eliminar' buttonStyle='bg-transparent border-transparent w-auto my-0' onClick={() => handleDeleteClick(row.id)} iconButton={<DeleteIcon classIcon='hover:stroke-red-500/90 hover:scale-125 w-4 h-4' />} />
                      </td>
                    )}
                  </tr>
                )
                : <tr><td className='text-center mx-auto' colSpan={6}>No hay registros</td></tr>}
          </tbody>
        </table>
        {actions && <Pagination totalPages={totalPages} currentPage={currentPage} onPageChange={onPageChange} />}
      </div>
    </Suspense>
  )
}
