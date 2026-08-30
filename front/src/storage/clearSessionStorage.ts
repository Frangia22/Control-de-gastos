export const SESSION_STORAGE_KEYS = [
  'token',
  'username',
  'rol',
  'permissions',
  'idUser'
] as const

export function clearSessionStorage (): void {
  SESSION_STORAGE_KEYS.forEach((key) => {
    localStorage.removeItem(key)
  })
}
