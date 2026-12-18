import { useContext, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { ErrorState } from '../components/ui/ErrorState'
import { PageContainer, PageHeader } from '../components/ui/PageLayout'
import { AuthContext } from '../context/useAuth'

const API_URL = import.meta.env.VITE_API_URL

export default function AiOAuthConsent () {
  const [searchParams] = useSearchParams()
  const { token } = useContext(AuthContext)
  const [error, setError] = useState('')
  const [pending, setPending] = useState<'approve' | 'deny' | null>(null)

  const clientId = searchParams.get('client_id') || ''
  const redirectUri = searchParams.get('redirect_uri') || ''
  const codeChallenge = searchParams.get('code_challenge') || ''
  const state = searchParams.get('state') || ''

  const decide = async (approved: boolean) => {
    setPending(approved ? 'approve' : 'deny')
    setError('')
    try {
      const response = await fetch(`${API_URL}mcp/oauth/decision`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          clientId,
          redirectUri,
          codeChallenge,
          state,
          approved
        })
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok || !data.redirect) {
        setError(data.message || 'No se pudo completar la autorización.')
        return
      }
      window.location.assign(data.redirect)
    } catch {
      setError('No se pudo completar la autorización.')
    } finally {
      setPending(null)
    }
  }

  return (
    <PageContainer width='2xl'>
      <PageHeader
        title='Autorizar asistente'
        description={`${clientId ? `«${clientId}»` : 'Este cliente'} va a poder consultar y registrar operaciones en tu cuenta.`}
      />
      {error && <ErrorState title='No se pudo autorizar' message={error} />}
      <div className='flex flex-col-reverse gap-3 rounded-ft-xl border border-ft-border bg-ft-surface p-4 dark:border-ft-border-dark dark:bg-ft-surface-dark sm:flex-row sm:justify-end'>
        <Button type='button' variant='secondary' className='w-full sm:w-auto' disabled={pending !== null} onClick={() => decide(false)}>
          {pending === 'deny' ? 'Denegando…' : 'Denegar'}
        </Button>
        <Button type='button' className='w-full sm:w-auto' disabled={pending !== null} onClick={() => decide(true)}>
          {pending === 'approve' ? 'Autorizando…' : 'Autorizar'}
        </Button>
      </div>
    </PageContainer>
  )
}
