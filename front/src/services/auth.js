const API_URL = import.meta.env.VITE_API_URL
export const signUp = async (user) => {
  try {
    const res = await fetch(`${API_URL}auth/sign-up`, {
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
/* Con POST export const verifyToken = async (token) => {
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
} */
export const verifyToken = async (token) => {
  try {
    const res = await fetch(`${API_URL}auth/verify-token`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      }
    })
    return res.json()
  } catch (error) {
    throw new Error(error)
  }
}
export const sendEmailResetPass = async (email) => {
  try {
    const res = await fetch(`${API_URL}auth/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email })
    })
    return res.json()
  } catch (error) {
    throw new Error(error)
  }
}
export const resetPass = async (token, password) => {
  try {
    const res = await fetch(`${API_URL}auth/reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ token, password })
    })
    return res.json()
  } catch (error) {
    throw new Error(error)
  }
}
