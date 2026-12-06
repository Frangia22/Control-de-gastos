import { useState } from 'react'
import { useRolAndPermissions } from '../hooks/useRolAndPermissions'
import { validateRequired } from '../helpers/validations'
import { Dropdown } from './Input'
import { Button } from './ui/Button'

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
    <section className='rounded-ft-xl border border-ft-border bg-ft-surface p-4 dark:border-ft-border-dark dark:bg-ft-surface-dark'>
      <h2 className='m-0 mb-4 text-lg font-semibold text-ft-text dark:text-ft-text-dark'>{title}</h2>
      <form className='space-y-4' onSubmit={handleSubmit} noValidate>
        <Dropdown optionLabel='Rol' value={role} error={errors.role} onChange={handleRoleChange} name={`role-${action}`} options={rols} />
        <Dropdown optionLabel='Permiso' value={permission} error={errors.permission} onChange={handlePermissionChange} name={`permission-${action}`} options={permissions} />
        <Button type='submit' variant={action === 'Quitar' ? 'secondary' : 'primary'} className='w-full sm:w-auto'>{action}</Button>
      </form>
    </section>
  )
}
