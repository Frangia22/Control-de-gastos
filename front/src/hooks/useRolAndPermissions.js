import { useEffect, useState } from 'react'
import { getRols, getRolsAndPermissions, getPermisisons, assignPermission, deletePermission } from '../services/rolsAndPermissions'

export const useRolAndPermissions = () => {
  const [dataRols, setDataRols] = useState([])
  const [rols, setRols] = useState([])
  const [permissions, setPermissions] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const getDataRolsAndPermissions = async () => {
    try {
      setLoading(true)
      const rolsAndPermissions = await getRolsAndPermissions()
      const { dataRow } = rolsAndPermissions
      setDataRols(dataRow)
      setLoading(false)
    } catch (error) {
      setError(error.message)
    }
  }
  const getRolsAll = async () => {
    try {
      setLoading(true)
      const rols = await getRols()
      setRols(rols)
    } catch (error) {
      setError(error.message)
    }
  }
  const getPermissionsAll = async () => {
    try {
      setLoading(true)
      const permisions = await getPermisisons()
      setPermissions(permisions)
    } catch (error) {
      setError(error.message)
    }
  }
  const assignedPermisison = async (data) => {
    try {
      const res = await assignPermission(data)
      return res
    } catch (error) {
      setError(error)
    }
  }
  const deletedPermisison = async (data) => {
    try {
      const res = await deletePermission(data)
      return res
    } catch (error) {
      setError(error)
    }
  }
  useEffect(() => {
    getDataRolsAndPermissions()
    getRolsAll()
    getPermissionsAll()
  }, [])
  return { dataRols, getDataRolsAndPermissions, rols, getRolsAll, permissions, assignedPermisison, deletedPermisison, loading, error }
}
