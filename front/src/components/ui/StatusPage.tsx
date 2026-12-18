import { Link } from 'react-router-dom'
import { buttonClassName } from './Button'

interface StatusPageProps {
  code: string
  title: string
  description: string
  illustration: { src: string; alt: string }
}

/** Full-page notice for routing outcomes (403, 404): one h1, the code as text and a way home. */
export function StatusPage ({ code, title, description, illustration }: StatusPageProps) {
  return (
    <main className='ft-app flex min-h-screen items-center justify-center bg-ft-surface-muted px-4 py-10 text-ft-text dark:bg-ft-surface-muted-dark dark:text-ft-text-dark'>
      <div className='ft-panel flex w-full max-w-lg flex-col items-center rounded-ft-2xl border border-[var(--rule)] bg-[var(--paper)] p-6 text-center sm:p-10'>
        <img src={illustration.src} alt={illustration.alt} className='mb-8 h-auto w-52 sm:w-64' />
        <p className='m-0 rounded-full bg-[var(--mint)] px-3 py-1 text-sm font-semibold tabular-nums text-ft-primary dark:text-ft-primary-dark'>{code}</p>
        <h1 className='m-0 mt-2 text-3xl font-bold tracking-tight sm:text-4xl'>{title}</h1>
        <p className='m-0 mt-4 max-w-md text-base leading-relaxed text-ft-text-muted dark:text-ft-text-muted-dark'>{description}</p>
        <Link to='/' className={buttonClassName('primary', { className: 'mt-8' })}>Volver al inicio</Link>
      </div>
    </main>
  )
}
