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
    .then((data) => {
      const { quantityTotal, amountTotal } = data
      return { quantityTotal, amountTotal }
    })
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
        'Content-Type': 'application/json'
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
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    })
    return res.json()
  } catch (error) {
    throw new Error(error)
  }
}
export const signUp = async (user) => {
  try {
    const res = await fetch(`${API_URL}auth/sing-up`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(user)
    })
    return res.json()
  } catch (error) {
    throw new Error(error)
  }
}
export const signIn = async (user) => {
  try {
    const res = await fetch(`${API_URL}auth/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(user)
    })
    return res.json()
  } catch (error) {
    throw new Error(error)
  }
}
export const verifyToken = async (token) => {
  try {
    const res = await fetch(`${API_URL}auth/verify-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ token })
    })
    return res.json()
  } catch (error) {
    throw new Error(error)
  }
}
