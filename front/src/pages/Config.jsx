import { useState } from 'react'
import { Table } from '../components/Table'
import { useRolAndPermissions } from '../hooks/useRolAndPermissions'
import { Popups } from '../components/Popups'
import { PermissForm } from '../components/PermissForm'
import { SkeletonTable } from '../components/skeletons/SkeletonTable'
const headersRol = [
  { key: 'rolName', name: 'Rol' },
  { key: 'Permissions', name: 'Permisos' }
]

export function Config () {
  const { dataRols, rols, permissions, getDataRolsAndPermissions, loading } = useRolAndPermissions()
  const [show, setShow] = useState({ error: false, success: false })
  const [message, setMessage] = useState('')
  const handlePermissionSubmit = (res) => {
    if (!res.error) {
      getDataRolsAndPermissions()
      setShow({ ...show, success: true })
      setMessage('Permiso asignado!!')
    } else {
      setShow({ ...show, error: true })
      setMessage('El permiso ya esta asignado')
    }
  }
  const handlePermissionDelete = (res) => {
    if (!res.error) {
      getDataRolsAndPermissions()
      setShow({ ...show, success: true })
      setMessage('Permiso quitado!!')
    } else {
      setShow({ ...show, error: true })
      setMessage('El permiso ya fue quitado')
    }
  }
  return (
    <main className='flex flex-col w-full justify-center'>
      <section className='hidden lg:flex lg:flex-row justify-around'>
        <PermissForm onSubmit={handlePermissionSubmit} rols={rols} permissions={permissions} title='Asignar permiso a rol' action='Asignar' />
        <PermissForm onDelete={handlePermissionDelete} rols={rols} permissions={permissions} title='Quitar permiso a rol' action='Quitar' />
      </section>
      <section className='hidden lg:flex lg:flex-row justify-around'>
        {loading
          ? <SkeletonTable width='w-3/4' headers={[1, 2]} />
          : <Table title='Roles y permisos' width='w-3/4' headers={headersRol} dataRow={dataRols} />}
      </section>
      {show && <Popups showMessage={show.success || show.error} message={message} className={show.error ? 'bg-red-500/70 text-slate-950 dark:text-slate-50' : 'bg-green-500/70 text-slate-950 dark:text-slate-50'} onClick={() => setShow(false)} />}
    </main>
  )
}
