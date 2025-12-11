import { precacheAndRoute } from 'workbox-precaching'

precacheAndRoute([{"revision":"2e1029e894129ef301c7f33315e46a32","url":"sw.js"},{"revision":"1872c500de691dce40960bb85481de07","url":"registerSW.js"},{"revision":"147c641311563ac70c9334ba708531f5","url":"index.html"},{"revision":null,"url":"assets/useMovements-CBGFnjKL.js"},{"revision":null,"url":"assets/useCategories-CaXXico4.js"},{"revision":null,"url":"assets/Pagination-DJ_zSiF7.js"},{"revision":null,"url":"assets/index-DFLyvKbC.css"},{"revision":null,"url":"assets/index-CDbYGpeC.js"},{"revision":null,"url":"assets/Filters-Bdv8ae-e.js"},{"revision":null,"url":"assets/Expenses-C3-kVBtA.js"},{"revision":null,"url":"assets/DashIncomes-Msh4OXQX.js"},{"revision":null,"url":"assets/Dashboard-BaPnwXNx.js"},{"revision":null,"url":"assets/categories-DqF1z9Ya.js"},{"revision":null,"url":"assets/Budgets-qIjljfo1.js"},{"revision":null,"url":"assets/Account-DQ9ulLMr.js"},{"revision":"72e1920e475d3c209509a1fccec5b8af","url":"wallet.svg"},{"revision":"b1f06d09d1259c32cad22f813239d17e","url":"manifest.webmanifest"}])
/* global clients */
// Basic Service Worker for Push Notifications
// eslint-disable-next-line no-unused-vars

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
