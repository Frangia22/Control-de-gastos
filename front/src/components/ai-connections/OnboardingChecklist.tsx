import type { OnboardingStep } from '../../hooks/useAiConnectionsOnboarding'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'

interface OnboardingChecklistProps {
  visible: boolean
  dismissed: boolean
  steps: OnboardingStep[]
  onDismiss: () => void
  onShowAgain: () => void
}

export function OnboardingChecklist ({
  visible,
  dismissed,
  steps,
  onDismiss,
  onShowAgain
}: OnboardingChecklistProps) {
  if (!visible && !dismissed) return null

  if (!visible && dismissed) {
    return (
      <div>
        <Button variant='ghost' className='px-0 text-ft-primary dark:text-ft-primary-dark' onClick={onShowAgain}>
          Ver guía de nuevo
        </Button>
      </div>
    )
  }

  return (
    <Card className='p-5 md:p-6' aria-labelledby='ai-onboarding-heading'>
      <div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
        <div className='min-w-0 flex-1'>
          <h2 id='ai-onboarding-heading' className='text-lg font-semibold text-ft-text dark:text-ft-text-dark'>
            Primeros pasos con Conexiones IA
          </h2>
          <p className='mt-1 max-w-xl text-sm leading-6 text-ft-text-muted dark:text-ft-text-muted-dark'>
            Seguí estos pasos para conectar tu asistente en pocos minutos.
          </p>
        </div>
        <Button variant='secondary' className='shrink-0 self-start' onClick={onDismiss}>
          Descartar
        </Button>
      </div>
      <ol className='m-0 mt-5 grid list-none gap-3 p-0 md:grid-cols-3' aria-label='Pasos de conexión'>
        {steps.map((step, index) => (
          <li
            key={step.id}
            className='flex items-start gap-3 rounded-ft-lg border border-ft-border bg-ft-surface/80 p-3 aria-[current=step]:border-[var(--credit)] dark:border-ft-border-dark dark:bg-ft-surface-dark/70'
            aria-current={index === steps.findIndex((item) => !item.completed) ? 'step' : undefined}
          >
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${step.completed ? 'bg-[var(--mint)] text-[var(--credit)]' : 'bg-[var(--canvas)] text-[var(--ink)]'}`}
              aria-hidden='true'
            >
              {step.completed ? '✓' : index + 1}
            </span>
            <span className='pt-1 text-sm text-ft-text dark:text-ft-text-dark'>
              {step.label}
              {step.completed && (
                <span className='sr-only'> — completado</span>
              )}
            </span>
          </li>
        ))}
      </ol>
    </Card>
  )
}
