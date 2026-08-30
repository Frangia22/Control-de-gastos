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
      <p className='mb-6 text-sm'>
        <button
          type='button'
          className='font-medium text-ft-primary underline-offset-2 hover:underline dark:text-ft-primary-dark'
          onClick={onShowAgain}
        >
          Ver guía de nuevo
        </button>
      </p>
    )
  }

  return (
    <Card className='mb-6 p-4 md:p-6' aria-labelledby='ai-onboarding-heading'>
      <div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
        <div>
          <h2 id='ai-onboarding-heading' className='text-lg font-semibold text-ft-text dark:text-ft-text-dark'>
            Primeros pasos con Conexiones IA
          </h2>
          <p className='mt-1 text-sm text-ft-text-muted dark:text-ft-text-muted-dark'>
            Seguí estos pasos para conectar tu asistente en pocos minutos.
          </p>
        </div>
        <Button variant='ghost' onClick={onDismiss}>
          Descartar
        </Button>
      </div>
      <ol className='mt-4 space-y-3' aria-label='Pasos de conexión'>
        {steps.map((step, index) => (
          <li
            key={step.id}
            className='flex items-start gap-3 rounded-ft-lg border border-ft-border px-3 py-2 dark:border-ft-border-dark'
            aria-current={index === steps.findIndex((item) => !item.completed) ? 'step' : undefined}
          >
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${step.completed ? 'bg-ft-success/20 text-ft-success dark:bg-ft-success-dark/20 dark:text-ft-success-dark' : 'bg-ft-surface-muted text-ft-text dark:bg-ft-surface-muted-dark dark:text-ft-text-dark'}`}
              aria-hidden='true'
            >
              {index + 1}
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
