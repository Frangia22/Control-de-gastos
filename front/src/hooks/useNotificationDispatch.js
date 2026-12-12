/* global Notification PushManager */
import { useEffect } from 'react'
import { dispatchNotifications } from '../services/intelligence'

export const DISPATCH_KEY = 'notificationsDispatchedAt'
// The server already sends each alert only once. This only keeps the app from
// asking on every page load (the endpoint is rate limited).
export const DISPATCH_EVERY_MS = 6 * 60 * 60 * 1000

const lastDispatchAt = () => Number(window.localStorage.getItem(DISPATCH_KEY)) || 0

// The server marks an alert as sent as soon as it sends it. Only ask when this
// browser can actually show the push, or the alert would be spent unseen.
const canShowPush = async () => {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return false
  if (typeof PushManager === 'undefined' || !navigator.serviceWorker) return false
  try {
    const registration = await navigator.serviceWorker.ready
    return Boolean(await registration.pushManager.getSubscription())
  } catch {
    return false
  }
}

// Sends the user's alerts as push notifications once in a while while they use
// the app. Failures stay silent and are retried on the next page load.
export const useNotificationDispatch = (token) => {
  useEffect(() => {
    if (!token) return undefined
    if (Date.now() - lastDispatchAt() < DISPATCH_EVERY_MS) return undefined

    let cancelled = false
    canShowPush()
      .then((allowed) => {
        if (!allowed || cancelled) return undefined
        return dispatchNotifications().then(() => {
          window.localStorage.setItem(DISPATCH_KEY, String(Date.now()))
        })
      })
      .catch((error) => console.error('Error sending notifications', error))

    return () => { cancelled = true }
  }, [token])
}
