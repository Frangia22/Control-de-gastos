import { useState } from 'react'
import { useRolAndPermissions } from '../hooks/useRolAndPermissions'
import { validateRequired } from '../helpers/validations'
import { Dropdown } from './Input'
import { Button } from './ButtonsTable'

export function PermissForm ({ title, action, rols, permissions, onSubmit, onDelete }) {
  const { assignedPermisison, deletedPermisison } = useRolAndPermissions()
  const [role, setRole] = useState('')
  const [permission, setPermision] = useState('')
  const [errors, setErrors] = useState({ role: '', permission: '' })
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
      if (action === 'Asignar') {
        try {
          const res = await assignedPermisison(data)
          onSubmit(res)
          setRole('')
          setPermision('')
        } catch (error) {
          console.error('Error al asignar el permiso:', error)
        }
      } else {
        try {
          const res = await deletedPermisison(data)
          onDelete(res)
          setRole('')
          setPermision('')
        } catch (error) {
          console.error('Error al asignar el permiso:', error)
        }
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
    <div className='w-full md:w-1/4 bg-slate-50 dark:bg-slate-800 rounded-2xl px-4'>
      <h1 className='text-center text-xl mb-0 mt-8 md:mt-2 py-2'>{title}</h1>
      <form className='px-2' onSubmit={handleSubmit}>
        <Dropdown optionLabel='Rol' value={role} error={errors.role} onChange={handleRoleChange} name='role' options={rols} />
        <Dropdown optionLabel='Permiso' value={permission} error={errors.permission} onChange={handlePermissionChange} name={permission} options={permissions} />
        <Button title={action} type='submit' buttonStyle='rounded-full bg-green-500/90 border-green-600/95 text-slate-900 hover:text-stone-950 hover:font-bold my-2 py-1.5 px-3' />
      </form>
    </div>
  )
}
