const API_URL = import.meta.env.VITE_API_URL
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
