'use client'
import { useWizard } from '../WizardContext'
import { StepCard, FieldGroup, YesNo, NavButtons } from '../StepCard'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'

const AGE_GROUPS = [
  { value: 'lion', label: 'Lion (K)' },
  { value: 'tiger', label: 'Tiger (1st)' },
  { value: 'wolf', label: 'Wolf (2nd)' },
  { value: 'bear', label: 'Bear (3rd)' },
  { value: 'webelos', label: 'Webelos (4th–5th)' },
  { value: 'scouts-bsa', label: 'Scouts BSA (11–17)' },
  { value: 'venturing', label: 'Venturing' },
  { value: 'sea-scouts', label: 'Sea Scouts' },
  { value: 'adults', label: 'Adults only' },
  { value: 'family', label: 'Family event' },
]

export function Step3Attendance() {
  const { data, updateData, goNext, goBack } = useWizard()

  function toggleAgeGroup(value: string) {
    const current = data.ageGroups || []
    if (current.includes(value)) {
      updateData({ ageGroups: current.filter((g) => g !== value) })
    } else {
      updateData({ ageGroups: [...current, value] })
    }
  }

  const total = (data.expectedScouts || 0) + (data.expectedAdults || 0) + (data.expectedFamilies || 0)

  return (
    <StepCard
      icon="👥"
      title="Attendance"
      description="Who is coming and how many? This affects food quantities, venue capacity, and communication needs."
    >
      <div className="space-y-5">
        <div className="grid grid-cols-3 gap-4">
          <FieldGroup label="Expected Scouts">
            <Input
              type="number"
              min={0}
              value={data.expectedScouts ?? 20}
              onChange={(e) => updateData({ expectedScouts: parseInt(e.target.value) || 0 })}
            />
          </FieldGroup>
          <FieldGroup label="Adult Leaders">
            <Input
              type="number"
              min={0}
              value={data.expectedAdults ?? 5}
              onChange={(e) => updateData({ expectedAdults: parseInt(e.target.value) || 0 })}
            />
          </FieldGroup>
          <FieldGroup label="Family / Guests">
            <Input
              type="number"
              min={0}
              value={data.expectedFamilies ?? 0}
              onChange={(e) => updateData({ expectedFamilies: parseInt(e.target.value) || 0 })}
            />
          </FieldGroup>
        </div>

        {total > 0 && (
          <div className="bg-blue-50 rounded-lg p-3 text-sm text-blue-800">
            <strong>Total expected attendees: {total}</strong>
            {total > 50 && <span className="block mt-1">Larger events need more lead time for logistics. Extra communication tasks will be added.</span>}
          </div>
        )}

        <FieldGroup label="Age Groups / Program Level" hint="Select all that apply.">
          <div className="grid grid-cols-2 gap-2">
            {AGE_GROUPS.map(({ value, label }) => (
              <label key={value} className="flex items-center gap-2 cursor-pointer">
                <Checkbox
                  checked={(data.ageGroups || []).includes(value)}
                  onCheckedChange={() => toggleAgeGroup(value)}
                />
                <span className="text-sm text-gray-700">{label}</span>
              </label>
            ))}
          </div>
        </FieldGroup>

        <FieldGroup
          label="Is registration / sign-up required?"
          hint="If yes, we'll schedule a registration deadline task and open signup at the right time."
        >
          <YesNo value={!!data.registrationRequired} onChange={(v) => updateData({ registrationRequired: v })} />
        </FieldGroup>

        {data.registrationRequired && (
          <FieldGroup
            label="Registration deadline (days before event)"
            hint="How many days before the event should registration close? Typical: 14 days."
          >
            <Input
              type="number"
              min={1}
              max={90}
              value={data.registrationDeadlineDays ?? 14}
              onChange={(e) => updateData({ registrationDeadlineDays: parseInt(e.target.value) || 14 })}
              className="w-32"
            />
          </FieldGroup>
        )}
      </div>

      <NavButtons onBack={goBack} onNext={goNext} />
    </StepCard>
  )
}
