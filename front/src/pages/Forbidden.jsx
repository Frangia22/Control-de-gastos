import { Link } from 'react-router-dom'

export function Forbidden () {
  return (
    <section className='grid place-items-center h-screen md:h-auto mx-auto'>
      <div className='flex flex-col mx-auto'>
        <span className='text-center text-slate-950 dark:text-slate-50 text-xl font-medium'>Lo siento! No tiene permisos</span>
        <img className='w-full h-5/6' src='../../img/403Forbidden.svg' alt='No tienes permisos' />
        <Link to='/' className='text-center no-underline text-slate-950 dark:text-slate-50 hover:font-bold'>Volver a la home</Link>
      </div>
    </section>
  )
}
