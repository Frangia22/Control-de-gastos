import type { ChangeEvent } from 'react'
import type { AdminNotice, AdminUserRow } from '../types/adminView'
import { useCallback, useState } from 'react'
import debounce from 'just-debounce-it'
import { Popups } from '../components/Popups'
import Pagination from '../components/Pagination'
import { InputText } from '../components/Input'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorState } from '../components/ui/ErrorState'
import { PageContainer, PageHeader } from '../components/ui/PageLayout'
import { RowsSkeleton } from '../components/ui/RowsSkeleton'
import { useUser } from '../hooks/useUser'
import { useSearch } from '../hooks/useFilters'

const ROWS = 5

function UserRow ({ user, onToggleStatus }: { user: AdminUserRow; onToggleStatus: (id: number, status: number) => void }) {
  const isActive = user.status === 1
  const role = user['Rol.rolName'] ?? user.Rol?.rolName ?? '—'

  return (
    <li className='flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between'>
      <div className='min-w-0 flex-1'>
        <p className='m-0 break-all text-base font-semibold text-ft-text dark:text-ft-text-dark'>{user.username}</p>
        <p className='m-0 break-all text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>{user.email}</p>
        <p className='m-0 mt-2 text-xs font-semibold text-ft-text-muted dark:text-ft-text-muted-dark'>
          <span>{role}</span> · <span className={`rounded-full px-2 py-1 ${isActive ? 'bg-[var(--mint)] text-ft-primary dark:text-ft-primary-dark' : 'bg-[var(--canvas)]'}`}>{isActive ? 'Activo' : 'Inactivo'}</span>
        </p>
      </div>
      <Button
        variant='secondary'
        className='w-full sm:w-auto'
        aria-label={`${isActive ? 'Desactivar' : 'Activar'} a ${user.username}`}
        onClick={() => onToggleStatus(user.id, user.status)}
      >
        {isActive ? 'Desactivar' : 'Activar'}
      </Button>
    </li>
  )
}

export function Users () {
  const { search, setSearch } = useSearch()
  const [notice, setNotice] = useState<AdminNotice | null>(null)
  const { dataRow, getUsers, updateUserStatus, currentPage, totalPages, loading, error } = useUser({ rows: ROWS, search })

  const debounceSearchData = useCallback(
    debounce((term: string) => {
      getUsers(ROWS, term)
    }, 500), []
  )

  const handleSearch = (event: ChangeEvent<HTMLInputElement>) => {
    const term = event.target.value
    debounceSearchData(term)
    setSearch(term)
  }

  const handleToggleStatus = (id: number, status: number) => {
    const nextStatus = status === 1 ? 0 : 1
    updateUserStatus(id, { status: nextStatus })
      .then((res) => {
        if (res) {
          getUsers(ROWS, search, currentPage)
          setNotice({ tone: 'success', text: `Usuario ${nextStatus === 1 ? 'activado' : 'desactivado'}.` })
        }
      })
      .catch((err) => {
        setNotice({ tone: 'error', text: `No se pudo cambiar el estado del usuario. ${err.message}` })
      })
  }

  const users = Array.isArray(dataRow) ? dataRow : []

  return (
    <PageContainer width='3xl'>
      <PageHeader title='Usuarios' description='Activá o desactivá el acceso de cada usuario.' />

      <InputText
        type='search'
        label='Buscar usuario'
        inputId='user-search'
        placeholder='Nombre de usuario o email'
        value={search}
        onChange={handleSearch}
        autoComplete='off'
      />

      {error && <ErrorState message={String(error)} onRetry={() => getUsers(ROWS, search, currentPage)} />}

      {loading
        ? <RowsSkeleton rows={ROWS} label='Cargando usuarios' />
        : !error && users.length === 0
            ? <EmptyState title='No hay usuarios para mostrar' description={search ? 'Probá con otra búsqueda.' : undefined} />
            : users.length > 0 && (
              <ul className='ft-panel m-0 list-none divide-y divide-ft-border overflow-hidden rounded-ft-xl border border-ft-border bg-ft-surface p-0 dark:divide-ft-border-dark dark:border-ft-border-dark dark:bg-ft-surface-dark'>
                {users.map((user) => <UserRow key={user.id} user={user} onToggleStatus={handleToggleStatus} />)}
              </ul>
              )}

      <Pagination totalPages={totalPages} currentPage={currentPage} onPageChange={(page) => getUsers(ROWS, search, page)} />

      {notice && (
        <Popups showMessage message={notice.text} tone={notice.tone} onClick={() => setNotice(null)} />
      )}
    </PageContainer>
  )
}
