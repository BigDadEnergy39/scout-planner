'use client'
import { useWizard } from '../WizardContext'
import { StepCard, FieldGroup, YesNo, NavButtons } from '../StepCard'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

const VENUE_TYPES = [
  { value: 'outdoor', label: '🌲 Outdoor', desc: 'Park, campsite, trail, or open space' },
  { value: 'indoor', label: '🏛️ Indoor', desc: 'Community hall, school gym, church' },
  { value: 'both', label: '🏕️ Both', desc: 'Indoor + outdoor spaces combined' },
]

export function Step2Venue() {
  const { data, updateData, goNext, goBack } = useWizard()

  return (
    <StepCard
      icon="📍"
      title="Venue & Location"
      description="Where will the event be held? Venue reservations and permits are often the longest lead-time items."
    >
      <div className="space-y-5">
        <FieldGroup label="Venue Type *">
          <div className="grid grid-cols-3 gap-3">
            {VENUE_TYPES.map(({ value, label, desc }) => (
              <button
                key={value}
                type="button"
                onClick={() => updateData({ venueType: value as 'indoor' | 'outdoor' | 'both' })}
                className={cn(
                  'p-3 rounded-lg border text-left transition-colors',
                  data.venueType === value
                    ? 'border-scout-green bg-scout-green/5 text-scout-green'
                    : 'border-gray-200 hover:border-gray-300'
                )}
              >
                <div className="font-medium text-sm">{label}</div>
                <div className="text-xs text-gray-500 mt-0.5">{desc}</div>
              </button>
            ))}
          </div>
        </FieldGroup>

        <FieldGroup label="Venue / Location Name">
          <Input
            placeholder="e.g. Camp Wilderness, First Baptist Church, City Park"
            value={data.venueName || ''}
            onChange={(e) => updateData({ venueName: e.target.value })}
          />
        </FieldGroup>

        <FieldGroup label="Address or Directions" hint="Used in participant communications.">
          <Input
            placeholder="123 Scout Way, Springfield, TX 75001"
            value={data.venueAddress || ''}
            onChange={(e) => updateData({ venueAddress: e.target.value })}
          />
        </FieldGroup>

        <FieldGroup
          label="Does the venue require a reservation or booking?"
          hint="If yes, we'll add a 'Reserve venue' task with appropriate lead time."
        >
          <YesNo
            value={!!data.venueReservationNeeded}
            onChange={(v) => updateData({ venueReservationNeeded: v })}
          />
        </FieldGroup>

        <FieldGroup
          label="Are any permits required?"
          hint="Park use permits, open flame permits, public event permits, etc."
        >
          <YesNo
            value={!!data.venuePermitNeeded}
            onChange={(v) => updateData({ venuePermitNeeded: v })}
          />
          {data.venuePermitNeeded && (
            <div className="mt-2 bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-800">
              ⚠️ Permits often take 4–8 weeks to process. We'll schedule this task 4 months before the event with cushion built in.
            </div>
          )}
        </FieldGroup>
      </div>

      <NavButtons onBack={goBack} onNext={goNext} />
    </StepCard>
  )
}
