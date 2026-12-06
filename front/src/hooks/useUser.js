import { useCallback, useEffect, useState } from 'react'
import { getDataUserByPk, getUsersAndRol, updateDataUser, updateStatusUser } from '../services/users'
// const userId = window.localStorage.getItem('idUser')
export const useUser = () => {
  const [userData, setUserData] = useState({})
  const [dataRow, setDataRow] = useState([])
  const [totalItems, setTotalItems] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [currentPage, setCurrentPage] = useState(0)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const dataUser = useCallback(async () => {
    try {
      setLoading(true)
      const user = await getDataUserByPk()
      setUserData(user)
    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }, [])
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
  const updateUserStatus = async (id, data) => {
    try {
      const res = await updateStatusUser(id, data)
      if (res) {
        return res
      } else {
        const errorData = await res.json()
        setError(errorData)
      }
    } catch (error) {
      setError(error.message)
    }
  }
  const getUsers = async (rows, search, page) => {
    try {
      setLoading(true)
      setError(null)
      const users = await getUsersAndRol(rows, search, page)
      const { dataRow, totalItems, totalPages, currentPage } = users
      setDataRow(dataRow)
      setTotalItems(totalItems)
      setTotalPages(totalPages)
      setCurrentPage(currentPage)
    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => {
    getUsers()
  }, [])

  return { dataUser, error, userData, updateUser, updateUserStatus, dataRow, getUsers, totalItems, totalPages, currentPage, loading }
}
