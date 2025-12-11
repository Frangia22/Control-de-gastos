/* global ServiceWorkerRegistration Notification */
import { useState, useEffect } from 'react'
import pushService from '../services/push'

// Helper to convert VAPID key
const urlBase64ToUint8Array = (base64String) => {
  const padding = '='.repeat((4 - base64String.length % 4) % 4)
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/')

  const rawData = window.atob(base64)
  const outputArray = new Uint8Array(rawData.length)

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i)
  }
  return outputArray
}

export const usePushNotifications = () => {
  const [isSupported, setIsSupported] = useState(false)
  const [isSubscribed, setIsSubscribed] = useState(false)
  const [permission, setPermission] = useState('default')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if ('serviceWorker' in navigator && 'PushManager' in window && 'showNotification' in ServiceWorkerRegistration.prototype) {
      setIsSupported(true)
      setPermission(Notification.permission)
      checkSubscription()
    }
  }, [])

  const checkSubscription = async () => {
    try {
      const registration = await navigator.serviceWorker.ready
      const subscription = await registration.pushManager.getSubscription()
      setIsSubscribed(!!subscription)
    } catch (err) {
      console.error('Error checking subscription', err)
    }
  }

  const subscribe = async () => {
    setLoading(true)
    setError(null)
    try {
      const registration = await navigator.serviceWorker.ready
      const publicKey = await pushService.getVapidPublicKey()
      const convertedVapidKey = urlBase64ToUint8Array(publicKey)

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: convertedVapidKey
      })

      await pushService.subscribeToPush(subscription)
      setIsSubscribed(true)
      setPermission('granted')
    } catch (err) {
      console.error('Error subscribing', err)
      setError('Error al suscribirse: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const unsubscribe = async () => {
    setLoading(true)
    try {
      const registration = await navigator.serviceWorker.ready
      const subscription = await registration.pushManager.getSubscription()

      if (subscription) {
        await subscription.unsubscribe()
        await pushService.unsubscribeFromPush(subscription.endpoint)
        setIsSubscribed(false)
      }
    } catch (err) {
      console.error('Error unsubscribing', err)
      setError('Error al desuscribirse')
    } finally {
      setLoading(false)
    }
  }

  const requestPermission = async () => {
    try {
      const result = await Notification.requestPermission()
      setPermission(result)
      if (result === 'granted') {
        subscribe()
      }
    } catch (err) {
      console.error('Error requesting permission', err)
    }
  }

  const sendTest = async () => {
    try {
      await pushService.sendTestNotification()
    } catch (err) {
      console.error('Error sending test', err)
      setError('Error enviando prueba')
    }
  }

  return {
    isSupported,
    isSubscribed,
    permission,
    loading,
    error,
    requestPermission,
    unsubscribe,
    sendTest
  }
}
