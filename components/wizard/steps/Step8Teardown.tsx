'use client'
import { useWizard } from '../WizardContext'
import { StepCard, FieldGroup, NavButtons } from '../StepCard'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

export function Step8Teardown() {
  const { data, updateData, goNext, goBack } = useWizard()

  return (
    <StepCard
      icon="🧹"
      title="Teardown & Cleanup"
      description="The end of an event is when volunteers are tired and want to go home. Plan teardown like a separate event."
    >
      <div className="space-y-5">
        <FieldGroup
          label="How many hours of teardown/cleanup after the event?"
          hint="Be realistic — most teardowns take longer than expected."
        >
          <div className="flex items-center gap-3">
            <Input
              type="number"
              min={0.5}
              max={12}
              step={0.5}
              value={data.teardownHoursNeeded ?? 1}
              onChange={(e) => updateData({ teardownHoursNeeded: parseFloat(e.target.value) || 1 })}
              className="w-28"
            />
            <span className="text-sm text-gray-500">hours after event ends</span>
          </div>
        </FieldGroup>

        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-sm text-slate-700">
          <p className="font-medium mb-2">Teardown tasks that will be automatically generated:</p>
          <ul className="space-y-1 text-slate-600 list-disc list-inside">
            <li>Brief teardown crew before event ends</li>
            <li>Site cleanup and Leave No Trace inspection</li>
            <li>Return borrowed / rented equipment (within 2 days)</li>
            <li>Send thank-you notes to volunteers (within 7 days)</li>
            <li>After-action report (within 14 days)</li>
          </ul>
        </div>

        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 text-sm text-emerald-800">
          <p className="font-medium mb-1">🌿 Leave No Trace</p>
          <p>BSA's commitment to Leave No Trace means scouts and leaders should inspect the site together and leave it better than they found it. A site walk-through task will be included.</p>
        </div>
      </div>

      <NavButtons onBack={goBack} onNext={goNext} />
    </StepCard>
  )
}
