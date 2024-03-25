import { useState } from 'react'
import { getDataUserByPk, updateDataUser } from '../services/users'
// const userId = window.localStorage.getItem('idUser')
export const useUser = () => {
  const [userData, setUserData] = useState({})
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const dataUser = async () => {
    try {
      setLoading(true)
      const user = await getDataUserByPk()
      setUserData(user)
      setLoading(false)
    } catch (error) {
      setError(error.message)
    }
  }
  const updateUser = async (data) => {
    try {
      const res = await updateDataUser(data)
      if (res.ok) {
        return res.json()
      } else {
        const errorData = await res.json()
        setError(errorData)
      }
    } catch (error) {
      setError(error.message)
    }
  }

  return { dataUser, error, userData, updateUser, loading }
}
