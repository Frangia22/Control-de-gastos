import { useState } from 'react'
import { useRolAndPermissions } from '../hooks/useRolAndPermissions'
import { Popups } from '../components/Popups'
import { PermissForm } from '../components/PermissForm'
import { ErrorState } from '../components/ui/ErrorState'
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton'
import { PageContainer, PageHeader } from '../components/ui/PageLayout'

function RoleRow ({ role }) {
  const names = (role.Permissions || []).map((permission) => permission.name)

  return (
    <li className='px-4 py-3'>
      <p className='m-0 text-base font-semibold text-ft-text dark:text-ft-text-dark'>{role.rolName}</p>
      <p className='m-0 mt-1 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
        {names.length > 0 ? names.join(', ') : 'Sin permisos'}
      </p>
    </li>
  )
}

export function Config () {
  const { dataRols, rols, permissions, getDataRolsAndPermissions, loading, error } = useRolAndPermissions()
  const [notice, setNotice] = useState(null)

  const handleResult = (res, { success, failure }) => {
    if (!res.error) {
      getDataRolsAndPermissions()
      setNotice({ tone: 'success', text: success })
    } else {
      setNotice({ tone: 'error', text: failure })
    }
  }

  const handlePermissionSubmit = (res) => handleResult(res, {
    success: 'Permiso asignado.',
    failure: 'El permiso ya está asignado.'
  })

  const handlePermissionDelete = (res) => handleResult(res, {
    success: 'Permiso quitado.',
    failure: 'El permiso ya fue quitado.'
  })

  const roles = Array.isArray(dataRols) ? dataRols : []

  return (
    <PageContainer width='4xl'>
      <PageHeader title='Roles y permisos' description='Asigná o quitá permisos de cada rol.' />

      <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
        <PermissForm onSubmit={handlePermissionSubmit} rols={rols} permissions={permissions} title='Asignar permiso a un rol' action='Asignar' />
        <PermissForm onDelete={handlePermissionDelete} rols={rols} permissions={permissions} title='Quitar permiso a un rol' action='Quitar' />
      </div>

      {error && <ErrorState message={String(error)} onRetry={getDataRolsAndPermissions} />}

      {loading && roles.length === 0
        ? <LoadingSkeleton lines={4} />
        : roles.length > 0 && (
          <section aria-labelledby='roles-heading'>
            <h2 id='roles-heading' className='m-0 mb-3 text-lg font-semibold text-ft-text dark:text-ft-text-dark'>Permisos por rol</h2>
            <ul className='m-0 list-none divide-y divide-ft-border overflow-hidden rounded-ft-xl border border-ft-border bg-ft-surface p-0 dark:divide-ft-border-dark dark:border-ft-border-dark dark:bg-ft-surface-dark'>
              {roles.map((role) => <RoleRow key={role.id ?? role.rolName} role={role} />)}
            </ul>
          </section>
          )}

      {notice && (
        <Popups showMessage message={notice.text} tone={notice.tone} onClick={() => setNotice(null)} />
      )}
    </PageContainer>
  )
}
