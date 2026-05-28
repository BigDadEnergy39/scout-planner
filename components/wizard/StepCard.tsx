import { cn } from '@/lib/utils'

interface StepCardProps {
  title: string
  description?: string
  icon?: string
  children: React.ReactNode
  className?: string
}

export function StepCard({ title, description, icon, children, className }: StepCardProps) {
  return (
    <div className={cn('bg-white rounded-xl shadow-sm border border-gray-200 p-6', className)}>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          {icon && <span className="text-2xl">{icon}</span>}
          {title}
        </h2>
        {description && <p className="text-gray-500 text-sm mt-1">{description}</p>}
      </div>
      {children}
    </div>
  )
}

interface FieldGroupProps {
  label: string
  hint?: string
  children: React.ReactNode
  className?: string
}

export function FieldGroup({ label, hint, children, className }: FieldGroupProps) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <label className="text-sm font-medium text-gray-700">{label}</label>
      {hint && <p className="text-xs text-gray-500">{hint}</p>}
      {children}
    </div>
  )
}

interface YesNoProps {
  value: boolean
  onChange: (v: boolean) => void
  label?: string
}

export function YesNo({ value, onChange, label }: YesNoProps) {
  return (
    <div className="flex gap-3">
      <button
        type="button"
        onClick={() => onChange(true)}
        className={cn(
          'px-5 py-2 rounded-lg border text-sm font-medium transition-colors',
          value ? 'bg-scout-green text-white border-scout-green' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
        )}
      >
        Yes
      </button>
      <button
        type="button"
        onClick={() => onChange(false)}
        className={cn(
          'px-5 py-2 rounded-lg border text-sm font-medium transition-colors',
          !value ? 'bg-scout-green text-white border-scout-green' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
        )}
      >
        No
      </button>
    </div>
  )
}

interface NavButtonsProps {
  onBack?: () => void
  onNext: () => void
  nextLabel?: string
  isLastStep?: boolean
  isLoading?: boolean
}

export function NavButtons({ onBack, onNext, nextLabel, isLastStep, isLoading }: NavButtonsProps) {
  return (
    <div className="flex justify-between pt-6 mt-6 border-t border-gray-100">
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          ← Back
        </button>
      ) : (
        <div />
      )}
      <button
        type="button"
        onClick={onNext}
        disabled={isLoading}
        className="px-6 py-2.5 text-sm font-medium text-white bg-scout-green rounded-lg hover:bg-scout-green/90 disabled:opacity-50 flex items-center gap-2"
      >
        {isLoading ? 'Creating...' : (nextLabel || 'Continue →')}
      </button>
    </div>
  )
}
