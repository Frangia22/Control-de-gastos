import { CheckCircleIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline'
import { Link, useSearchParams } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'

const CLIENT_HINTS: Record<string, string> = {
  'cursor-desktop': 'En Cursor: Customize → MCP → verificá que finance-tracking esté conectado. Si usaste token, pegá el mcp.json en .cursor/mcp.json.',
  chatgpt: 'En ChatGPT: configurá el conector MCP con la URL del servidor y completá OAuth si el cliente lo solicita.',
  'claude-desktop': 'En Claude Desktop: agregá el servidor MCP en la configuración del cliente y autorizá cuando se abra el navegador.',
  opencode: 'En OpenCode: usá la URL MCP y el método de autenticación que elegiste (OAuth o token).'
}

export default function AiConnectionSuccess () {
  const [params] = useSearchParams()
  const client = params.get('client') || 'cliente'
  const status = params.get('status') || 'connected'
  const isConnected = status === 'connected'

  const hint = CLIENT_HINTS[client] || 'Volvé a tu cliente de IA y probá una consulta, por ejemplo: «listá mis últimos movimientos».'

  return (
    <section className='mx-auto max-w-2xl px-4 py-10'>
      <Card className='p-6 text-center sm:p-8'>
        {isConnected
          ? <CheckCircleIcon aria-hidden='true' className='mx-auto mb-4 size-12 text-ft-primary dark:text-ft-primary-dark' />
          : <ExclamationCircleIcon aria-hidden='true' className='mx-auto mb-4 size-12 text-ft-danger dark:text-ft-danger-dark' />}
        <h1 className='text-2xl font-semibold text-ft-text dark:text-ft-text-dark'>
          {isConnected ? '¡Conexión autorizada!' : 'Conexión no autorizada'}
        </h1>
        <p className='mt-3 text-ft-text-muted dark:text-ft-text-muted-dark'>
          {isConnected
            ? `Autorizaste correctamente el cliente «${client}».`
            : `No autorizaste el acceso para «${client}». Podés intentarlo de nuevo cuando quieras.`}
        </p>

        {isConnected && (
          <p className='mt-4 text-left text-sm text-ft-text dark:text-ft-text-dark'>
            {hint}
          </p>
        )}

        <div className='mt-8 flex flex-col justify-center gap-3 sm:flex-row'>
          <Link to='/ai-connections'>
            <Button>Volver a conexiones</Button>
          </Link>
          <Link to='/dashboard'>
            <Button variant='secondary'>Ir al panel</Button>
          </Link>
        </div>
      </Card>
    </section>
  )
}
