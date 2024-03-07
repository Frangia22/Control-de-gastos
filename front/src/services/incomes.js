const API_URL = 'http://localhost:4001/v1/'
export const getIncomes = (rows, search, page) => {
  return fetch(`${API_URL}movements/?size=${rows || 5}&search=${search || ''}&page=${page || 0}`)
    .then((response) => response.json())
    .then((data) => {
      const { dataRow, totalItems, totalPages, currentPage } = data
      return { dataRow, totalItems, totalPages, currentPage }
    })
}
export const getMovementsTotalAndQuantity = (type) => {
  return fetch(`${API_URL}movements/movements-total-and-quantity?type=${type || 1}`)
    .then((response) => response.json())
    .then((data) => {
      const { quantityTotal, amountTotal } = data
      return { quantityTotal, amountTotal }
    })
}
export const getLastIncome = () => {
  return fetch(`${API_URL}movements/last-income`)
    .then((response) => response.json())
    .then((data) => {
      return data
    })
}
export const getLastExpense = () => {
  return fetch(`${API_URL}movements/last-expense`)
    .then((response) => response.json())
    .then((data) => {
      return data
    })
}
export const getBalance = () => {
  return fetch(`${API_URL}movements/balance`)
    .then((response) => response.json())
    .then((data) => {
      const { balance } = data
      return { balance }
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
    const res = await fetch(`${API_URL}movements/${id}`)
    return res.json()
  } catch (error) {
    throw new Error(error)
  }
}
export const updateIncome = async (id, data) => {
  try {
    const res = await fetch(`${API_URL}movements/${id}`, {
      method: 'DELETE',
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
