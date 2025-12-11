const baseUrl = `${import.meta.env.VITE_API_URL}push`

const getConfig = () => {
  const token = window.localStorage.getItem('token')
  return {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  }
}

const getVapidPublicKey = async () => {
  const response = await fetch(`${baseUrl}/vapid-public-key`)
  if (!response.ok) {
    const text = await response.text()
    throw new Error(`Error getting VAPID key: ${response.status} ${text}`)
  }
  const data = await response.json()
  return data.publicKey
}

const subscribeToPush = async (subscription) => {
  const config = getConfig()
  const response = await fetch(`${baseUrl}/subscribe`, {
    method: 'POST',
    headers: config.headers,
    body: JSON.stringify(subscription)
  })
  if (!response.ok) {
    const text = await response.text()
    throw new Error(`Error subscribing: ${response.status} ${text}`)
  }
  return response.json()
}

const unsubscribeFromPush = async (endpoint) => {
  const config = getConfig()
  const response = await fetch(`${baseUrl}/unsubscribe`, {
    method: 'DELETE',
    headers: config.headers,
    body: JSON.stringify({ endpoint })
  })
  return response.json() // Delete usually returns 200/204 so body might be optional to parse depending on backend
}

const sendTestNotification = async () => {
  const config = getConfig()
  const response = await fetch(`${baseUrl}/test`, {
    method: 'POST',
    headers: config.headers
  })
  if (!response.ok) {
    const text = await response.text()
    throw new Error(`Error sending test: ${response.status} ${text}`)
  }
  return response.json()
}

export default {
  getVapidPublicKey,
  subscribeToPush,
  unsubscribeFromPush,
  sendTestNotification
}
