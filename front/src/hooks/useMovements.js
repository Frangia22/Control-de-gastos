import { useEffect, useState } from 'react'
import { getBalance, getHistoryMovements, getIncomes, getLastExpense, getLastIncome, getMovementsTotalAndQuantity, getMonthlyStats } from '../services/movements'
import { getAllPayments } from '../services/wayToPay'
// const API_URL = 'http://localhost:4001/v1/'

const LOAD_ERROR = 'No se pudieron cargar los movimientos. Revisá tu conexión e intentá de nuevo.'

export function useMovements () {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [dataRow, setDataRow] = useState([])
  const [totalItems, setTotalItems] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [currentPage, setCurrentPage] = useState(0)
  const refreshData = (rows, search, page) => {
    const type = window.location.pathname === '/expense' ? 2 : 1
    setLoading(true)
    setError('')
    getIncomes(rows, search, type, page)
      .then((newDataRow) => {
        const { dataRow, totalItems, totalPages, currentPage } = newDataRow
        setDataRow(dataRow)
        setTotalItems(totalItems)
        setTotalPages(totalPages)
        setCurrentPage(currentPage)
      })
      .catch((err) => {
        console.error(err)
        setError(LOAD_ERROR)
      })
      .finally(() => setLoading(false))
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
  return { dataRow, totalItems, totalPages, currentPage, loading, error, refreshData }
}
export function useMovementsTotalAndQuantity (type) {
  const [quantityTotal, setQuantityTotal] = useState(0)
  const [amountTotal, setAmountTotal] = useState(0)
  const [payments, setPayments] = useState([])
  const [loadingCard, setLoading] = useState(false)
  const [totalsError, setTotalsError] = useState(false)
  const refreshQuantityAndAmountTotal = (newType = type) => {
    setLoading(true)
    setTotalsError(false)
    getMovementsTotalAndQuantity(newType)
      .then((data) => {
        setQuantityTotal(data.quantityTotal)
        setAmountTotal(data.conversionStatus === 'unavailable' ? null : data.amountTotal)
      })
      .catch((err) => {
        console.error(err)
        setTotalsError(true)
      })
      .finally(() => setLoading(false))
    // Payment methods are secondary: if they fail the form simply has no options yet.
    getAllPayments()
      .then((data) => {
        setPayments(data)
      })
      .catch((err) => {
        console.error(err)
      })
  }
  useEffect(() => {
    refreshQuantityAndAmountTotal()
  }, [])
  return { quantityTotal, amountTotal, payments, refreshQuantityAndAmountTotal, loadingCard, totalsError }
}
function asMovementRows (payload) {
  if (Array.isArray(payload)) return payload
  if (payload && Array.isArray(payload.dataRow)) return payload.dataRow
  return []
}

export function useLastMovements () {
  const [lastIncome, setLastIncome] = useState([])
  const [lastExpense, setLastExpense] = useState([])
  const [incomeTotal, setIncomeTotal] = useState(0)
  const [expenseTotal, setExpenseTotal] = useState(0)
  const [balance, setBalance] = useState(0)
  const [incomePercentage, setIncomePercentage] = useState(0)
  const [expensePercentage, setExpensePercentage] = useState(0)
  const [balancePercentage, setBalancePercentage] = useState(0)
  const [conversionWarning, setConversionWarning] = useState('')
  const [movementsHistory, setMovementsHistory] = useState([])
  const [ready, setReady] = useState(false)

  const refreshDataDash = () => {
    const requests = [
      getLastIncome().then((data) => setLastIncome(asMovementRows(data))).catch(() => setLastIncome([])),
      getLastExpense().then((data) => setLastExpense(asMovementRows(data))).catch(() => setLastExpense([])),
      getMovementsTotalAndQuantity(1).then((data) => {
        if (data.conversionStatus === 'unavailable') {
          setIncomeTotal(null)
          setIncomePercentage(null)
          setConversionWarning(data.conversionMessage || 'No se pudieron calcular los totales convertidos.')
        } else {
          setIncomeTotal(data.amountTotal)
          setIncomePercentage(data.percentageChange)
        }
      }).catch(() => {
        setIncomeTotal(null)
        setIncomePercentage(null)
      }),
      getMovementsTotalAndQuantity(2).then((data) => {
        if (data.conversionStatus === 'unavailable') {
          setExpenseTotal(null)
          setExpensePercentage(null)
          setConversionWarning(data.conversionMessage || 'No se pudieron calcular los totales convertidos.')
        } else {
          setExpenseTotal(data.amountTotal)
          setExpensePercentage(data.percentageChange)
        }
      }).catch(() => {
        setExpenseTotal(null)
        setExpensePercentage(null)
      }),
      getBalance().then((data) => {
        if (data.conversionStatus === 'unavailable') {
          setBalance(null)
          setBalancePercentage(null)
          setConversionWarning(data.conversionMessage || 'No se pudieron calcular los totales convertidos.')
        } else {
          setBalance(data.balance)
          setBalancePercentage(data.percentageChange)
        }
      }).catch(() => {
        setBalance(null)
        setBalancePercentage(null)
      }),
      getHistoryMovements().then(setMovementsHistory).catch(() => setMovementsHistory([]))
    ]

    return Promise.allSettled(requests).then(() => {
      setReady(true)
    })
  }

  useEffect(() => {
    refreshDataDash()
  }, [])

  return {
    lastIncome,
    lastExpense,
    incomeTotal,
    expenseTotal,
    balance,
    movementsHistory,
    incomePercentage,
    expensePercentage,
    balancePercentage,
    conversionWarning,
    refreshDataDash,
    ready
  }
}

export function useMonthlyStats () {
  const [monthlyStats, setMonthlyStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    getMonthlyStats()
      .then((data) => {
        setMonthlyStats(data)
        setLoading(false)
      })
      .catch((error) => {
        console.error('Error fetching monthly stats:', error)
        setLoading(false)
      })
  }, [])

  return { monthlyStats, loading }
}
