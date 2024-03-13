import { useState } from 'react'
import { singIn } from '../../../back/services/auth'

const API_URL = 'http://localhost:4001/v1/'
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
  const updateData = async (id, data) => {
    try {
      const res = await fetch(`${API_URL}/movements/${id}`, {
        method: 'PUT',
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
  const signUp = async (user) => {
    setError(null)
    try {
      const response = await signUp(user)
      return response
    } catch (error) {
      setError(error.message)
    }
  }
  const signIn = async (user) => {
    setError(null)
    try {
      const res = await singIn(user)
      return res
    } catch (error) {
      setError(error.message)
    }
  }
  return { getDataById, createData, updateData, deleteData, signUp, signIn, error }
}
