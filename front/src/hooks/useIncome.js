import { useEffect, useState } from 'react'
import { getIncomes, getMovementsTotalAndQuantity } from '../services/incomes'
// const API_URL = 'http://localhost:4001/v1/'

export function useIncome () {
  const [loading, setLoading] = useState(false)
  const [dataRow, setDataRow] = useState([])
  const [totalItems, setTotalItems] = useState()
  const [totalPages, setTotalPages] = useState()
  const [currentPage, setCurrentPage] = useState()
  const refreshData = (rows, search, page) => {
    setLoading(true)
    getIncomes(rows, search, page).then((newDataRow) => {
      const { dataRow, totalItems, totalPages, currentPage } = newDataRow
      setDataRow(dataRow)
      setTotalItems(totalItems)
      setTotalPages(totalPages)
      setCurrentPage(currentPage)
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
  return { dataRow, totalItems, totalPages, currentPage, loading, refreshData }
}
export function useMovementsTotalAndQuantity (type) {
  const [quantityTotal, setQuantityTotal] = useState(0)
  const [amountTotal, setAmountTotal] = useState(0)
  const refreshQuantityAndAmountTotal = (newType = type) => {
    getMovementsTotalAndQuantity(newType)
      .then((newQuantityAndAmountTotal) => {
        const { quantityTotal, amountTotal } = newQuantityAndAmountTotal
        setQuantityTotal(quantityTotal)
        setAmountTotal(amountTotal)
      })
  }
  useEffect(() => {
    refreshQuantityAndAmountTotal()
  }, [])
  return { quantityTotal, amountTotal, refreshQuantityAndAmountTotal }
}
