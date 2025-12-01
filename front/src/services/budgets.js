const API_URL = import.meta.env.VITE_API_URL
const token = window.localStorage.getItem('token')

export const getBudgets = () => {
  return fetch(`${API_URL}budgets`, {
    headers: {
      Authorization: `Bearer ${window.localStorage.getItem('token') || token}`
    }
  })
    .then((response) => response.json())
}

export const createBudget = async (data) => {
  try {
    const res = await fetch(`${API_URL}budgets`, {
      method: 'POST',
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

export const updateBudget = async (id, data) => {
  try {
    const res = await fetch(`${API_URL}budgets/${id}`, {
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

export const deleteBudget = async (id) => {
  try {
    const res = await fetch(`${API_URL}budgets/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${window.localStorage.getItem('token') || token}`
      }
    })
    return res.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const getBudgetsStatus = () => {
  return fetch(`${API_URL}budgets/status`, {
    headers: {
      Authorization: `Bearer ${window.localStorage.getItem('token') || token}`
    }
  })
    .then((response) => response.json())
}
