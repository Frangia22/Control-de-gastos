export function formatPatSuffix (tokenPrefix: string): string {
  if (!tokenPrefix) return '????'
  return tokenPrefix.slice(-4)
}
