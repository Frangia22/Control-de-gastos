import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { ThemePreferenceField } from './ThemePreferenceField'
import { ThemeContext } from '../../theme/useTheme'

describe('ThemePreferenceField', () => {
  it('permite cambiar preferencia de tema', () => {
    const setThemePreference = vi.fn()
    render(
      <ThemeContext.Provider value={{
        preference: 'system',
        resolvedTheme: 'light',
        setThemePreference
      }}
      >
        <ThemePreferenceField />
      </ThemeContext.Provider>
    )
    fireEvent.click(screen.getByLabelText('Oscuro'))
    expect(setThemePreference).toHaveBeenCalledWith('dark')
  })
})
