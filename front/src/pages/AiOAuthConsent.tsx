import { useContext, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { AuthContext } from '../context/useAuth'

const API_URL = import.meta.env.VITE_API_URL

export default function AiOAuthConsent () {
  const [searchParams] = useSearchParams()
  const { token } = useContext(AuthContext)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  const clientId = searchParams.get('client_id') || ''
  const redirectUri = searchParams.get('redirect_uri') || ''
  const codeChallenge = searchParams.get('code_challenge') || ''
  const state = searchParams.get('state') || ''

  const decide = async (approved: boolean) => {
    setPending(true)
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
      setPending(false)
    }
  }

  return (
    <section className='mx-auto w-full max-w-lg space-y-4 pb-8'>
      <h1 className='m-0 text-2xl font-bold text-ft-text dark:text-ft-text-dark'>Autorizar asistente</h1>
      <p className='m-0 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
        {clientId ? `«${clientId}»` : 'Este cliente'} va a poder consultar y registrar operaciones en tu cuenta.
      </p>
      {error && <p className='m-0 text-sm text-ft-danger dark:text-ft-danger-dark' role='alert'>{error}</p>}
      <div className='flex flex-col gap-3 sm:flex-row'>
        <Button type='button' variant='secondary' className='w-full sm:w-auto' disabled={pending} onClick={() => decide(false)}>
          Denegar
        </Button>
        <Button type='button' className='w-full sm:w-auto' disabled={pending} onClick={() => decide(true)}>
          {pending ? 'Autorizando…' : 'Autorizar'}
        </Button>
      </div>
    </section>
  )
}
