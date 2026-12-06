import { StatusPage } from '../components/ui/StatusPage'

export function Forbidden () {
  return (
    <StatusPage
      code='Error 403'
      title='Acceso denegado'
      description='No tenés permisos para acceder a esta sección. Contactá al administrador si creés que es un error.'
      illustration={{ src: '/img/403Forbidden.svg', alt: '' }}
    />
  )
}
