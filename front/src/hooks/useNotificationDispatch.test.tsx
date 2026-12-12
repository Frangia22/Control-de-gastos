import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, renderHook, waitFor } from '@testing-library/react'

const dispatchNotifications = vi.fn()
vi.mock('../services/intelligence', () => ({
  dispatchNotifications: (...args: unknown[]) => dispatchNotifications(...args)
}))

import { useNotificationDispatch, DISPATCH_KEY, DISPATCH_EVERY_MS } from './useNotificationDispatch'

function stubBrowser ({ permission = 'granted', subscription = {} as object | null, supported = true } = {}) {
  vi.stubGlobal('Notification', { permission })
  if (supported) {
    vi.stubGlobal('PushManager', class {})
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: { ready: Promise.resolve({ pushManager: { getSubscription: () => Promise.resolve(subscription) } }) }
    })
  } else {
    vi.stubGlobal('PushManager', undefined)
    Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: undefined })
  }
}

describe('useNotificationDispatch', () => {
  beforeEach(() => {
    dispatchNotifications.mockReset()
    dispatchNotifications.mockResolvedValue({ sent: 1 })
    window.localStorage.clear()
  })
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('asks the server to send the alerts when the user is signed in and has push on', async () => {
    stubBrowser()
    renderHook(() => useNotificationDispatch('token'))

    await waitFor(() => expect(dispatchNotifications).toHaveBeenCalledTimes(1))
    expect(window.localStorage.getItem(DISPATCH_KEY)).not.toBeNull()
  })

  it('does nothing without a session', async () => {
    stubBrowser()
    renderHook(() => useNotificationDispatch(null))

    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(dispatchNotifications).not.toHaveBeenCalled()
  })

  it('does nothing when the permission is not granted: the alert would be marked as sent and never seen', async () => {
    stubBrowser({ permission: 'default' })
    renderHook(() => useNotificationDispatch('token'))

    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(dispatchNotifications).not.toHaveBeenCalled()
  })

  it('does nothing when this browser has no push subscription', async () => {
    stubBrowser({ subscription: null })
    renderHook(() => useNotificationDispatch('token'))

    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(dispatchNotifications).not.toHaveBeenCalled()
  })

  it('does nothing in a browser without push support', async () => {
    stubBrowser({ supported: false })
    renderHook(() => useNotificationDispatch('token'))

    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(dispatchNotifications).not.toHaveBeenCalled()
  })

  it('does not ask again before the interval is over', async () => {
    stubBrowser()
    window.localStorage.setItem(DISPATCH_KEY, String(Date.now() - DISPATCH_EVERY_MS + 60_000))
    renderHook(() => useNotificationDispatch('token'))

    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(dispatchNotifications).not.toHaveBeenCalled()
  })

  it('asks again once the interval is over', async () => {
    stubBrowser()
    window.localStorage.setItem(DISPATCH_KEY, String(Date.now() - DISPATCH_EVERY_MS - 1000))
    renderHook(() => useNotificationDispatch('token'))

    await waitFor(() => expect(dispatchNotifications).toHaveBeenCalledTimes(1))
  })

  it('does not remember a failed attempt, so the next page load tries again', async () => {
    stubBrowser()
    dispatchNotifications.mockRejectedValue(new Error('network down'))
    renderHook(() => useNotificationDispatch('token'))

    await waitFor(() => expect(dispatchNotifications).toHaveBeenCalledTimes(1))
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(window.localStorage.getItem(DISPATCH_KEY)).toBeNull()
  })
})
