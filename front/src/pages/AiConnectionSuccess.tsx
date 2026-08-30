import { Link, useSearchParams } from 'react-router-dom'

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
    <section className='mx-4 md:mx-auto max-w-2xl py-10'>
      <div className='rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 p-8 text-center shadow-sm'>
        <h1 className='text-2xl font-semibold text-slate-900 dark:text-slate-50'>
          {isConnected ? '¡Conexión autorizada!' : 'Conexión no autorizada'}
        </h1>
        <p className='mt-3 text-slate-600 dark:text-slate-300'>
          {isConnected
            ? `Autorizaste correctamente el cliente «${client}».`
            : `No autorizaste el acceso para «${client}». Podés intentarlo de nuevo cuando quieras.`}
        </p>

        {isConnected && (
          <p className='mt-4 text-sm text-slate-700 dark:text-slate-200 text-left'>
            {hint}
          </p>
        )}

        <div className='mt-8 flex flex-col sm:flex-row gap-3 justify-center'>
          <Link
            to='/ai-connections'
            className='rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-600'
          >
            Volver a conexiones
          </Link>
          <Link
            to='/dashboard'
            className='rounded-lg border border-slate-300 dark:border-slate-600 px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
          >
            Ir al panel
          </Link>
        </div>
      </div>
    </section>
  )
}
