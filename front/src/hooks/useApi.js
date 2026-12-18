import { useState } from 'react'

const API_URL = import.meta.env.VITE_API_URL
export function useApi () {
  const [error, setError] = useState(null)
  const createData = async (data) => {
    setError(null)
    /* Llamo al service directamente --> try {
      const response = await createIncome(data)
      return response
    } catch (error) {
      setError(error)
    } */
    try {
      const res = await fetch(`${API_URL}movements`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${window.localStorage.getItem('token')}`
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
  const deleteData = async (id) => {
    setError(null)
    try {
      const res = await fetch(`${API_URL}movements/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${window.localStorage.getItem('token')}`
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
  const getDataById = async (id) => {
    try {
      const res = await fetch(`${API_URL}movements/${id}`, {
        headers: {
          Authorization: `Bearer ${window.localStorage.getItem('token')}`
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
  const updateData = async (id, data) => {
    try {
      const res = await fetch(`${API_URL}movements/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${window.localStorage.getItem('token')}`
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
  return { getDataById, createData, updateData, deleteData, error }
}
