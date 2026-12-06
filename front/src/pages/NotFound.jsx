import { StatusPage } from '../components/ui/StatusPage'

export function NotFound () {
  return (
    <StatusPage
      code='Error 404'
      title='Página no encontrada'
      description='La página que estás buscando no existe o fue movida. Volvé al inicio para continuar.'
      illustration={{ src: '/img/404Cat.svg', alt: '' }}
    />
  )
}
