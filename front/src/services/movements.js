import { normalizePaymentStatus } from '../utils/paymentStatus'
import { authFetch } from './authFetch'
const API_URL = import.meta.env.VITE_API_URL
const token = window.localStorage.getItem('token')
export const getIncomes = (rows, search, type, page) => {
  return fetch(`${API_URL}movements/?size=${rows || 5}&search=${search || ''}&page=${page || 0}&type=${type || 1}`, {
    headers: {
      Authorization: `Bearer ${window.localStorage.getItem('token') || token}`
    }
  })
    .then((response) => response.json())
    .then((data) => {
      const { dataRow, totalItems, totalPages, currentPage } = data
      return { dataRow, totalItems, totalPages, currentPage }
    })
}
const bearer = () => ({ Authorization: `Bearer ${window.localStorage.getItem('token') || token}` })

// The month at a glance: balance, income and expense with quantities and how
// they compare with the month before. One request feeds the dashboard and the
// income and expense cards.
export const getSummary = async () => {
  const response = await fetch(`${API_URL}movements/summary`, { headers: bearer() })
  if (!response.ok) {
    throw new Error('No pudimos cargar el resumen')
  }
  return response.json()
}

// Same shape the cards always used, now read from the summary instead of a
// second endpoint that repeated the same month queries.
export const getMovementsTotalAndQuantity = async (type) => {
  const data = await getSummary()
  const isExpense = [2, '2', 'expense'].includes(type)
  const totals = (data.totals && data.totals[isExpense ? 'expense' : 'income']) || {}
  return {
    conversionStatus: data.conversionStatus,
    conversionMessage: data.conversionMessage,
    quantityTotal: totals.quantity,
    amountTotal: totals.amount,
    percentageChange: totals.percentageChange,
    exchangeRates: data.exchangeRates
  }
}

const getLatest = (type) => {
  return fetch(`${API_URL}movements/?type=${type}&size=5&count=false`, { headers: bearer() })
    .then((response) => response.json())
}
export const getLastIncome = () => getLatest(1)
export const getLastExpense = () => getLatest(2)
export const getHistoryMovements = () => {
  return fetch(`${API_URL}movements/history-movements`, {
    headers: {
      Authorization: `Bearer ${window.localStorage.getItem('token')}`
    }
  })
    .then((response) => response.json())
    .then((data) => {
      return data
    })
}
export const createIncome = async (data) => {
  try {
    const res = await authFetch('movements', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    })
    return res.json()
  } catch (error) {
    throw new Error(error)
  }
}
export const deleteIncome = async (id) => {
  try {
    const res = await fetch(`${API_URL}movements/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${window.localStorage.getItem('token') || token}`
      }
    })
    return res.json()
  } catch (error) {
    throw new Error(error)
  }
}
export const getIncomeById = async (id) => {
  try {
    const res = await fetch(`${API_URL}movements/${id}`, {
      headers: {
        Authorization: `Bearer ${window.localStorage.getItem('token') || token}`
      }
    })
    return res.json()
  } catch (error) {
    throw new Error(error)
  }
}
export const updateIncome = async (id, data) => {
  try {
    const res = await fetch(`${API_URL}movements/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${window.localStorage.getItem('token') || token}`
      },
      body: JSON.stringify(data)
    })
    return res.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const getExpensesByCategory = async (month, year) => {
  try {
    const res = await fetch(`${API_URL}movements/breakdown?by=category&month=${month}&year=${year}`, {
      headers: {
        Authorization: `Bearer ${window.localStorage.getItem('token') || token}`
      }
    })
    return res.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const getMonthlyStats = async () => {
  try {
    const res = await fetch(`${API_URL}movements/breakdown?by=day`, {
      headers: {
        Authorization: `Bearer ${window.localStorage.getItem('token') || token}`
      }
    })
    return res.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const getPendingExpenses = async ({ size = 3 } = {}) => {
  const params = new URLSearchParams({
    type: '2',
    status: 'pending',
    page: '0',
    size: String(size)
  })
  const response = await fetch(`${API_URL}movements/?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${window.localStorage.getItem('token') || token}`
    }
  })
  if (!response.ok) {
    throw new Error('No pudimos cargar tus pendientes')
  }
  const data = await response.json()
  if (!data || typeof data.summary?.count !== 'number') {
    throw new Error('No pudimos cargar tus pendientes')
  }
  const rows = Array.isArray(data.dataRow) ? data.dataRow : []
  return {
    items: rows.map((row) => ({
      id: Number(row.id ?? 0),
      date: String(row.date ?? '').slice(0, 10),
      detail: String(row.detail ?? ''),
      amount: Number(row.amount ?? 0),
      currencyCode: String(row.currencyCode || 'ARS'),
      status: normalizePaymentStatus(row.status) ?? false
    })),
    summary: {
      count: data.summary.count,
      totalArs: data.summary.totalArs ?? null,
      oldestDate: data.summary.oldestDate ?? null,
      overdueCount: Number(data.summary.overdueCount ?? 0),
      conversionStatus: data.summary.conversionStatus === 'unavailable' ? 'unavailable' : 'ok'
    }
  }
}
