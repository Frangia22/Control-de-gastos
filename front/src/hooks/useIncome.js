import { useEffect, useState } from 'react'
const API_URL = 'http://localhost:4001/v1/'

export function useIncome () {
  const [loading, setLoading] = useState(false)
  const [dataRow, setDataRow] = useState([])
  useEffect(() => {
    setLoading(true)
    fetch(`${API_URL}/movements`)
      .then((response) => response.json())
      .then((data) => {
        console.log(data)
        const { dataRow } = data
        setDataRow(dataRow)
        setLoading(true)
      })
  }
  , [])
  return { dataRow, loading }
}
