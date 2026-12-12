import { normalizePaymentStatus } from '../utils/paymentStatus'
import { authFetch } from './authFetch'
const API_URL = import.meta.env.VITE_API_URL
const token = window.localStorage.getItem('token')
export const getIncomes = (rows, search, type, page) => {
  return fetch(`${API_URL}movements/?size=${rows || 5}&search=${search || ''}&page=${page || 0}&user=${window.localStorage.getItem('idUser')}&type=${type || 1}`, {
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
export const getMovementsTotalAndQuantity = (type) => {
  return fetch(`${API_URL}movements/movements-total-and-quantity?type=${type || 1}&user=${window.localStorage.getItem('idUser')}`, {
    headers: {
      Authorization: `Bearer ${window.localStorage.getItem('token') || token}`
    }
  })
    .then((response) => response.json())
}
export const getLastIncome = () => {
  return fetch(`${API_URL}movements/last-income?user=${window.localStorage.getItem('idUser')}`, {
    headers: {
      Authorization: `Bearer ${window.localStorage.getItem('token') || token}`
    }
  })
    .then((response) => response.json())
    .then((data) => {
      return data
    })
}
export const getLastExpense = () => {
  return fetch(`${API_URL}movements/last-expense?user=${window.localStorage.getItem('idUser')}`, {
    headers: {
      Authorization: `Bearer ${window.localStorage.getItem('token') || token}`
    }
  })
    .then((response) => response.json())
    .then((data) => {
      return data
    })
}
export const getBalance = () => {
  return fetch(`${API_URL}movements/summary?user=${window.localStorage.getItem('idUser')}`, {
    headers: {
      Authorization: `Bearer ${window.localStorage.getItem('token') || token}`
    }
  })
    .then((response) => response.json())
    .then((data) => {
      return data
    })
}
export const getHistoryMovements = () => {
  return fetch(`${API_URL}movements/history-movements?user=${window.localStorage.getItem('idUser')}`, {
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
    const res = await fetch(`${API_URL}movements/breakdown?by=category&user=${window.localStorage.getItem('idUser')}&month=${month}&year=${year}`, {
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
    const res = await fetch(`${API_URL}movements/breakdown?by=day&user=${window.localStorage.getItem('idUser')}`, {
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
