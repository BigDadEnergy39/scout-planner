'use client'
import { useWizard } from '../WizardContext'
import { StepCard, FieldGroup, NavButtons } from '../StepCard'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'

const EQUIPMENT_OPTIONS = [
  { value: 'tents', label: '⛺ Tents / shelters' },
  { value: 'canopy', label: '🏕️ Canopies / tarps' },
  { value: 'tables', label: '🪑 Tables and chairs' },
  { value: 'av', label: '🎤 Audio / visual equipment' },
  { value: 'trailer', label: '🚚 Troop trailer' },
  { value: 'first-aid', label: '🩺 First Aid kit / station' },
  { value: 'generator', label: '⚡ Generator / power' },
  { value: 'signage', label: '🪧 Signage / banners' },
  { value: 'registration', label: '📋 Registration table setup' },
  { value: 'toilet', label: '🚻 Portable restrooms' },
]

export function Step6Setup() {
  const { data, updateData, goNext, goBack } = useWizard()

  function toggleEquipment(value: string) {
    const current = data.equipmentNeeded || []
    if (current.includes(value)) {
      updateData({ equipmentNeeded: current.filter((e) => e !== value) })
    } else {
      updateData({ equipmentNeeded: [...current, value] })
    }
  }

  return (
    <StepCard
      icon="🔧"
      title="Setup & Equipment"
      description="What do you need to bring or rent? Who handles setup? Planning this early avoids last-minute scrambles."
    >
      <div className="space-y-5">
        <FieldGroup
          label="How many hours of setup time before the event?"
          hint="This determines when your setup crew needs to arrive."
        >
          <div className="flex items-center gap-3">
            <Input
              type="number"
              min={0.5}
              max={24}
              step={0.5}
              value={data.setupHoursNeeded ?? 2}
              onChange={(e) => updateData({ setupHoursNeeded: parseFloat(e.target.value) || 2 })}
              className="w-28"
            />
            <span className="text-sm text-gray-500">hours before event start</span>
          </div>
        </FieldGroup>

        <FieldGroup
          label="Equipment needed"
          hint="Check everything that needs to be arranged, borrowed, or rented."
        >
          <div className="grid grid-cols-2 gap-2">
            {EQUIPMENT_OPTIONS.map(({ value, label }) => (
              <label key={value} className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50">
                <Checkbox
                  checked={(data.equipmentNeeded || []).includes(value)}
                  onCheckedChange={() => toggleEquipment(value)}
                />
                <span className="text-sm text-gray-700">{label}</span>
              </label>
            ))}
          </div>
        </FieldGroup>

        {(data.equipmentNeeded || []).length > 0 && (
          <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-3 text-sm text-indigo-800">
            📦 An equipment inventory and reservation task will be scheduled 2 weeks before the event.
          </div>
        )}
      </div>

      <NavButtons onBack={goBack} onNext={goNext} />
    </StepCard>
  )
}
