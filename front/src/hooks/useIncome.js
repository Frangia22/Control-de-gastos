import { useEffect, useState } from 'react'
const API_URL = 'http://localhost:4001/v1/'

export function useIncome () {
  const [loading, setLoading] = useState(false)
  const [dataRow, setDataRow] = useState([])
  const getIncomes = () => {
    setLoading(true)
    fetch(`${API_URL}/movements`)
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
/*
fetch(`${API_URL}/movements`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      })
        .then((response) => response.json())
        .then((res) => {
          if (res) {
            refreshData()
            clickCloseModal()
            console.log('Movimiento creado con exito')
          }
        })
        .catch((error) => {
          console.error(error)
        })
*/
