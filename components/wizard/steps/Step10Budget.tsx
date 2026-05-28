'use client'
import { useWizard } from '../WizardContext'
import { StepCard, FieldGroup, YesNo, NavButtons } from '../StepCard'
import { Input } from '@/components/ui/input'

export function Step10Budget() {
  const { data, updateData, goNext, goBack } = useWizard()

  return (
    <StepCard
      icon="💰"
      title="Budget"
      description="Even a simple event has costs. Getting the budget right up front prevents headaches later."
    >
      <div className="space-y-5">
        <FieldGroup label="Does this event have a budget?">
          <YesNo value={!!data.hasBudget} onChange={(v) => updateData({ hasBudget: v })} />
        </FieldGroup>

        {data.hasBudget && (
          <>
            <div className="grid grid-cols-2 gap-4">
              <FieldGroup label="Estimated total cost ($)" hint="Venue, food, supplies, awards, etc.">
                <Input
                  type="number"
                  min={0}
                  placeholder="0"
                  value={data.estimatedCost ?? ''}
                  onChange={(e) => updateData({ estimatedCost: parseFloat(e.target.value) || undefined })}
                />
              </FieldGroup>

              <FieldGroup label="Per-participant fee ($)" hint="Leave blank if the unit covers costs.">
                <Input
                  type="number"
                  min={0}
                  placeholder="0"
                  value={data.participantFee ?? ''}
                  onChange={(e) => updateData({ participantFee: parseFloat(e.target.value) || undefined })}
                />
              </FieldGroup>
            </div>

            {data.estimatedCost && data.participantFee && (
              <div className="bg-lime-50 border border-lime-200 rounded-lg p-3 text-sm text-lime-800">
                At {data.participantFee}/person with {(data.expectedScouts || 0) + (data.expectedAdults || 0)} expected attendees,
                you'd collect ${((data.participantFee || 0) * ((data.expectedScouts || 0) + (data.expectedAdults || 0))).toLocaleString()}.
                {(data.participantFee || 0) * ((data.expectedScouts || 0) + (data.expectedAdults || 0)) < (data.estimatedCost || 0) && (
                  <span className="text-orange-700 block mt-1">⚠️ Fee income may not cover estimated costs — consider a unit subsidy or higher fee.</span>
                )}
              </div>
            )}

            <FieldGroup
              label="Does this budget require committee approval before spending?"
              hint="Most units require committee approval for expenses over a threshold."
            >
              <YesNo value={!!data.budgetApprovalNeeded} onChange={(v) => updateData({ budgetApprovalNeeded: v })} />
              {data.budgetApprovalNeeded && (
                <p className="text-xs text-gray-500 mt-1">
                  A budget approval task will be scheduled 3 months before the event — early enough to adjust plans if needed.
                </p>
              )}
            </FieldGroup>
          </>
        )}

        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-sm text-gray-600">
          <p className="font-medium mb-1">📊 Financial follow-up tasks</p>
          <p>After the event, a task to submit receipts and reconcile expenses to the treasurer will be automatically scheduled.</p>
        </div>
      </div>

      <NavButtons onBack={goBack} onNext={goNext} />
    </StepCard>
  )
}
