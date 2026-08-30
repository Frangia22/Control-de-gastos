export function buildPostLoginRedirect (
  nextUrl: string | null,
  token: string,
  navigate: (path: string) => void
): void {
  if (!nextUrl) {
    navigate('/dashboard')
    return
  }

  const decoded = decodeURIComponent(nextUrl)
  if (decoded.startsWith('http://') || decoded.startsWith('https://')) {
    const url = new URL(decoded)
    url.searchParams.set('access_token', token)
    window.location.href = url.toString()
    return
  }

  navigate(decoded)
}
