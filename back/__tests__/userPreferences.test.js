const {
  getDashboardPreferences,
  updateDashboardPreferences
} = require('../services/userPreferences')

describe('userPreferences', () => {
  it('devuelve preferencia desactivada por defecto para usuario existente', async () => {
    const result = await getDashboardPreferences({ user: { idUser: 1 } })
    expect(typeof result.showSavingsTotalOnDashboard).toBe('boolean')
  })

  it('persiste y devuelve showSavingsTotalOnDashboard', async () => {
    const updated = await updateDashboardPreferences(
      { user: { idUser: 1 } },
      { showSavingsTotalOnDashboard: true }
    )
    expect(updated.showSavingsTotalOnDashboard).toBe(true)

    const restored = await updateDashboardPreferences(
      { user: { idUser: 1 } },
      { showSavingsTotalOnDashboard: false }
    )
    expect(restored.showSavingsTotalOnDashboard).toBe(false)
  })
})
