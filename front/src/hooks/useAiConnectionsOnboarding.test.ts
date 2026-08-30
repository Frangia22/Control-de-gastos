import { describe, expect, it, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useAiConnectionsOnboarding } from './useAiConnectionsOnboarding'

describe('useAiConnectionsOnboarding', () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem('idUser', '42')
  })

  it('muestra checklist cuando no está descartado', () => {
    const { result } = renderHook(() => useAiConnectionsOnboarding([]))
    expect(result.current.visible).toBe(true)
    expect(result.current.steps).toHaveLength(3)
  })

  it('persiste dismiss por usuario', () => {
    const { result } = renderHook(() => useAiConnectionsOnboarding([]))
    act(() => {
      result.current.dismiss()
    })
    expect(result.current.visible).toBe(false)
    expect(localStorage.getItem('ft:42:aiConnections.onboardingDismissed')).toBe('true')

    localStorage.setItem('idUser', '99')
    const other = renderHook(() => useAiConnectionsOnboarding([]))
    expect(other.result.current.visible).toBe(true)
  })

  it('showAgain restablece el checklist', () => {
    const { result } = renderHook(() => useAiConnectionsOnboarding([]))
    act(() => {
      result.current.dismiss()
    })
    act(() => {
      result.current.showAgain()
    })
    expect(result.current.visible).toBe(true)
    expect(localStorage.getItem('ft:42:aiConnections.onboardingDismissed')).toBe('false')
  })

  it('marca paso de conexión cuando hay conexiones activas', () => {
    const { result } = renderHook(() => useAiConnectionsOnboarding([
      {
        id: 1,
        connectionType: 'pat',
        label: 'Cursor',
        tokenPrefix: 'abcd',
        createdAt: '2026-08-01T00:00:00.000Z'
      }
    ]))
    expect(result.current.steps[1].completed).toBe(true)
    expect(result.current.steps[2].completed).toBe(true)
  })
})
