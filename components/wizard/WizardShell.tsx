'use client'
import { useWizard, TOTAL_STEPS } from './WizardContext'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

const STEP_LABELS = [
  'Event Basics',
  'Venue',
  'Attendance',
  'Food',
  'Activities',
  'Setup',
  'Safety',
  'Teardown',
  'Communications',
  'Budget',
  'Volunteer Roles',
  'Review & Generate',
]

interface WizardShellProps {
  children: React.ReactNode
}

export function WizardShell({ children }: WizardShellProps) {
  const { step, totalSteps } = useWizard()
  const progress = ((step - 1) / (totalSteps - 1)) * 100

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-scout-green text-white px-6 py-4 shadow">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <span className="text-2xl">⚜️</span>
          <div>
            <h1 className="font-bold text-lg leading-tight">New Event Wizard</h1>
            <p className="text-scout-tan text-sm">
              Step {step} of {totalSteps}: {STEP_LABELS[step - 1]}
            </p>
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-3">
        <div className="max-w-3xl mx-auto">
          <Progress value={progress} className="h-2" />
          <div className="flex justify-between mt-2 overflow-x-auto">
            {STEP_LABELS.map((label, i) => (
              <div
                key={i}
                className={cn(
                  'text-xs whitespace-nowrap px-1',
                  i + 1 === step ? 'text-scout-green font-semibold' : i + 1 < step ? 'text-gray-400' : 'text-gray-300'
                )}
              >
                {i + 1 === step ? `● ${label}` : i + 1 < step ? '✓' : '○'}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-6 py-8">{children}</div>
    </div>
  )
}
