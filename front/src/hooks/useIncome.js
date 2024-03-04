import { useEffect, useState } from 'react'
import { getIncomes } from '../services/incomes'
// const API_URL = 'http://localhost:4001/v1/'

export function useIncome () {
  const [loading, setLoading] = useState(false)
  const [dataRow, setDataRow] = useState([])
  const refreshData = (rows, search) => {
    setLoading(true)
    getIncomes(rows, search).then((newDataRow) => {
      setDataRow(newDataRow)
      setLoading(false)
    })
    // fetch(`${API_URL}/movements/?size=${rows || 5}`)
    //   .then((response) => response.json())
    //   .then((data) => {
    //     const { dataRow } = data
    //     setDataRow(dataRow)
    //     setLoading(false)
    //   })
  }
  useEffect(() => {
    refreshData()
  }, [])
  return { dataRow, loading, refreshData }
}
