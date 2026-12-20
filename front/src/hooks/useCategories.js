import { useEffect, useState } from 'react'
import { getAllCategories } from '../services/categories'

export function useCategories () {
  const [categories, setCategories] = useState(/** @type {import('../types/category').Category[]} */ ([]))
  const [loading, setLoading] = useState(false)

  const refreshCategories = () => {
    setLoading(true)
    getAllCategories()
      .then((data) => {
        setCategories(data.length > 0 ? data : [])
        setLoading(false)
      })
      .catch((err) => {
        console.error(err)
        setLoading(false)
      })
  }

  useEffect(() => {
    refreshCategories()
  }, [])

  return { categories, loading, refreshCategories }
}
