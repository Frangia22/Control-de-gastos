import { useEffect, useState } from 'react'
import { getBalance, getHistoryMovements, getIncomes, getLastExpense, getLastIncome, getMovementsTotalAndQuantity } from '../services/movements'
import { getAllPayments } from '../services/wayToPay'
// const API_URL = 'http://localhost:4001/v1/'

export function useMovements () {
  const [loading, setLoading] = useState(false)
  const [dataRow, setDataRow] = useState([])
  const [totalItems, setTotalItems] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [currentPage, setCurrentPage] = useState(0)
  const refreshData = (rows, search, page) => {
    const type = window.location.pathname === '/expense' ? 2 : 1
    setLoading(true)
    getIncomes(rows, search, type, page).then((newDataRow) => {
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
  const [payments, setPayments] = useState([])
  const [loadingCard, setLoading] = useState(false)
  const refreshQuantityAndAmountTotal = (newType = type) => {
    setLoading(true)
    getMovementsTotalAndQuantity(newType)
      .then((newQuantityAndAmountTotal) => {
        const { quantityTotal, amountTotal } = newQuantityAndAmountTotal
        setQuantityTotal(quantityTotal)
        setAmountTotal(amountTotal)
        setLoading(false)
      })
    getAllPayments()
      .then((data) => {
        setPayments(data)
      })
  }
  useEffect(() => {
    refreshQuantityAndAmountTotal()
  }, [])
  return { quantityTotal, amountTotal, payments, refreshQuantityAndAmountTotal, loadingCard }
}
export function useLastMovements () {
  const [lastIncome, setLastIncome] = useState([])
  const [lastExpense, setLastExpense] = useState([])
  const [incomeTotal, setIncomeTotal] = useState(0)
  const [expenseTotal, setExpenseTotal] = useState(0)
  const [balance, setBalance] = useState(0)
  const [movementsHistory, setMovementsHistory] = useState([])
  const refreshDataDash = () => {
    getLastIncome()
      .then((income) => {
        setLastIncome(income)
      })
    getLastExpense()
      .then((data) => {
        setLastExpense(data)
      })
    getBalance()
      .then((data) => {
        const { income, expense, balance } = data
        setIncomeTotal(income)
        setExpenseTotal(expense)
        setBalance(balance)
      })
    getHistoryMovements()
      .then((data) => {
        setMovementsHistory(data)
      })
  }
  useEffect(() => {
    refreshDataDash()
  }, [])
  return { lastIncome, lastExpense, incomeTotal, expenseTotal, balance, movementsHistory }
}
