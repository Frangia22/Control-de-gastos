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
      <div className={`${width} lg:mx-4 bg-slate-50 dark:bg-slate-800 p-2 rounded-xl`}>
        <h1 className='m-0 p-1 text-xl text-center'>{title}</h1>
        {actions && <Filters onChange={onChange} value={value} onSearchChange={onSearchChange} searchValue={searchValue} />}
        <table className='w-full min-w-max table-auto bg-slate-50 dark:bg-slate-900/70 rounded'>
          <thead className='bg-slate-200 dark:bg-slate-900 rounded'>
            <tr>
              {headers.map(item =>
                <th key={item.key} className='text-slate-950 dark:text-slate-100 font-medium text-sm'>{item.name}</th>
              )}
              {actions && <th className='text-slate-950 dark:text-slate-100 font-medium text-sm'>Acciones</th>}
            </tr>
          </thead>
          <tbody>
            {loading
              ? <tr><th className='text-center' colSpan={5} rowSpan={5}><SkeletonTd actions headers={headers} /></th></tr>
              : dataRow && dataRow.length > 0
                ? dataRow.map((row) =>
                  <tr className='odd:bg-slate-200/5 even:bg-slate-200 dark:odd:bg-slate-900/5 dark:even:bg-slate-900' key={row.id}>
                    {headers.map(header =>
                      <td className='text-xs text-slate-950 dark:text-slate-100' key={header.key}>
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
                          ? <Button buttonStyle='bg-transparent border-transparent w-auto my-0' onClick={() => handleChangeStatusUser(row.id, row.status)} iconButton={row.status === 0 ? <PlayIcon classIcon='hover:stroke-green-500/90 hover:scale-125 w-4 h-4' /> : <PauseIcon classIcon='hover:stroke-red-500/90 hover:scale-125 w-4 h-4' />} />
                          : <Button buttonStyle='bg-transparent border-transparent w-auto my-0' onClick={() => handleEdit(row.id)} iconButton={<EditIcon classIcon='hover:stroke-green-500/90 hover:scale-125 w-4 h-4' />} />}
                        <Button buttonStyle='bg-transparent border-transparent w-auto my-0' onClick={() => handleDeleteClick(row.id)} iconButton={<DeleteIcon classIcon='hover:stroke-red-500/90 hover:scale-125 w-4 h-4' />} />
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
