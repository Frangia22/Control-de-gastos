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
  return fetch(`${API_URL}movements/balance?user=${window.localStorage.getItem('idUser')}`, {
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
    const res = await fetch(`${API_URL}movements`, {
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
    const res = await fetch(`${API_URL}movements/expenses-by-category?user=${window.localStorage.getItem('idUser')}&month=${month}&year=${year}`, {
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
    const res = await fetch(`${API_URL}movements/monthly-stats?user=${window.localStorage.getItem('idUser')}`, {
      headers: {
        Authorization: `Bearer ${window.localStorage.getItem('token') || token}`
      }
    })
    return res.json()
  } catch (error) {
    throw new Error(error)
  }
}
