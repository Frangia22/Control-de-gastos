import { useEffect, useState } from 'react'
const API_URL = 'http://localhost:4001/v1/'

export function useIncome () {
  const [loading, setLoading] = useState(false)
  const [dataRow, setDataRow] = useState([])
  const getIncomes = (rows) => {
    setLoading(true)
    fetch(`${API_URL}/movements/?size=${rows || 5}`)
      .then((response) => response.json())
      .then((data) => {
        const { dataRow } = data
        setDataRow(dataRow)
        setLoading(false)
      })
  }
  useEffect(() => {
    getIncomes()
  }, [])
  return { dataRow, loading, refreshData: getIncomes }
}
export function useCreatedIncome () {
  const [error, setError] = useState(null)
  const createData = async (data) => {
    setError(null)
    try {
      const res = await fetch(`${API_URL}/movements`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      })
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
  return { createData, error }
}
export function useDeleteIncome () {
  const [error, setError] = useState(null)
  const deleteData = async (id) => {
    setError(null)
    try {
      const res = await fetch(`${API_URL}movements/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        }
      })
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
  return { deleteData, error }
}
export function useDataById () {
  const [error, setError] = useState(null)
  const getDataById = async (id) => {
    try {
      const res = await fetch(`${API_URL}/movements/${id}`)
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
  return { getDataById, error }
}
