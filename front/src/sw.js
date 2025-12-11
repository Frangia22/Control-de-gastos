/* global clients */
// Basic Service Worker for Push Notifications
// eslint-disable-next-line no-unused-vars
import { precacheAndRoute } from 'workbox-precaching'

precacheAndRoute(self.__WB_MANIFEST)

self.addEventListener('push', function (event) {
  if (event.data) {
    const data = JSON.parse(event.data.text())
    const title = data.title || 'Control de Gastos'
    const options = {
      body: data.body || 'Nueva notificación',
      icon: data.icon || '/wallet.svg',
      badge: '/wallet.svg',
      vibrate: [100, 50, 100],
      data: {
        url: data.url || '/'
      }
    }

    event.waitUntil(
      self.registration.showNotification(title, options)
    )
  }
})

self.addEventListener('notificationclick', function (event) {
  event.notification.close()

  event.waitUntil(
    clients.matchAll({ type: 'window' }).then(windowClients => {
      // Check if there is already a window open with this URL
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i]
        // If so, focus it.
        if (client.url === '/' && 'focus' in client) {
          return client.focus()
        }
      }
      // If not, open a new window.
      if (clients.openWindow) {
        return clients.openWindow('/')
      }
    })
  )
})
