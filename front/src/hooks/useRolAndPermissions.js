import { useEffect, useState } from 'react'
import { getRolsAndPermissions } from '../services/rolsAndPermissions'

export const useRolAndPermissions = () => {
  const [dataRols, setDataRols] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const getDataRolsAndPermissions = async () => {
    try {
      setLoading(true)
      const rolsAndPermissions = await getRolsAndPermissions()
      const { dataRow } = rolsAndPermissions
      console.log(dataRols['Permissions.name'])
      setDataRols(dataRow)
      setLoading(false)
    } catch (error) {
      setError(error.message)
    }
  }
  useEffect(() => {
    getDataRolsAndPermissions()
  }, [])
  return { dataRols, getDataRolsAndPermissions, loading, error }
}
