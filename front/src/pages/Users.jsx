import { useState } from 'react'
import { Button } from '../components/ButtonsTable'
import { Dropdown } from '../components/Input'
import { Table } from '../components/Table'
import { useRolAndPermissions } from '../hooks/useRolAndPermissions'
import { useUser } from '../hooks/useUser'
import { validateRequired } from '../helpers/validations'
import { Popups } from '../components/Popups'
const headers = [
  { key: 'username', name: 'Username' },
  { key: 'email', name: 'Email' },
  { key: 'Rol.rolName', name: 'Rol' },
  { key: 'status', name: 'Estado' }
]
const headersRol = [
  { key: 'rolName', name: 'Rol' },
  { key: 'Permissions', name: 'Permisos' }
]

export function Users () {
  const { dataRols, rols, permissions, assignedPermisison, getDataRolsAndPermissions } = useRolAndPermissions()
  const { dataRow } = useUser()
  const [role, setRole] = useState('')
  const [permission, setPermision] = useState('')
  const [errors, setErrors] = useState({ role: '', permission: '' })
  const [show, setShow] = useState({ error: false, success: false })
  const [message, setMessage] = useState('')
  const handleRoleChange = (event) => {
    const newRole = event.target.value
    setRole(newRole)
    setErrors({ ...errors, role: validateRequired(newRole, 'Rol') })
  }
  const handlePermissionChange = (event) => {
    const newPermission = event.target.value
    setPermision(newPermission)
    setErrors({ ...errors, permission: validateRequired(newPermission, 'Permiso') })
  }
  const isFormValid = () => {
    return !validateRequired(role) && !validateRequired(permission) && Object.values(errors).every(error => error === '')
  }
  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isFormValid()) {
      const data = { idRol: role, idPermission: permission }
      try {
        const res = await assignedPermisison(data)
        if (!res.error) {
          getDataRolsAndPermissions()
          setRole('')
          setPermision('')
          setShow({ ...show, success: true })
          setMessage('Permiso asignado!!')
        } else {
          setShow({ ...show, error: true })
          setMessage(res.error)
        }
      } catch (error) {
        setShow({ ...show, error: true })
        setMessage('Error al asignar el permiso')
      }
    } else {
      const newErrors = {
        role: validateRequired(role, 'Rol'),
        permission: validateRequired(permission, 'Permiso')
      }
      setErrors(newErrors)
    }
  }
  return (
    <main className='flex flex-col w-full justify-center'>
      <section className='hidden lg:flex lg:flex-row justify-around'>
        <div className='w-full md:w-1/4 bg-slate-50 dark:bg-slate-800 rounded-2xl px-4'>
          <h1 className='text-center text-xl mb-0 mt-8 md:mt-2 py-2'>Asignar permiso a rol</h1>
          <form className='px-2' onSubmit={handleSubmit}>
            <Dropdown optionLabel='Rol' value={role} error={errors.role} onChange={handleRoleChange} name='role' options={rols} />
            <Dropdown optionLabel='Permiso' value={permission} error={errors.permission} onChange={handlePermissionChange} name={permission} options={permissions} />
            <Button title='Asignar' type='submit' buttonStyle='rounded-full bg-green-500/90 border-green-600/95 text-slate-900 hover:text-stone-950 hover:font-bold my-2 py-1.5 px-3' />
          </form>
        </div>
        <Table title='Roles y permisos' width='w-1/4' headers={headersRol} dataRow={dataRols} />
      </section>
      <section className='hidden lg:flex lg:flex-row justify-around'>
        <Table title='Usuarios' width='w-3/4' headers={headers} dataRow={dataRow} />
      </section>
      {show && <Popups showMessage={show.success || show.error} message={message} className={show.error ? 'bg-red-500/70 text-slate-950 dark:text-slate-50' : 'bg-green-500/70 text-slate-950 dark:text-slate-50'} onClick={() => setShow(false)} />}
    </main>
  )
}
