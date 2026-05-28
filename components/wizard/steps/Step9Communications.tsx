'use client'
import { useWizard } from '../WizardContext'
import { StepCard, FieldGroup, YesNo, NavButtons } from '../StepCard'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'

const NOTIFICATION_METHODS = [
  { value: 'email', label: '📧 Email list' },
  { value: 'website', label: '🌐 Unit website' },
  { value: 'facebook', label: '📘 Facebook group' },
  { value: 'bandapp', label: '📱 Band app' },
  { value: 'scoutbook', label: '📓 Scoutbook' },
  { value: 'in-person', label: '🗣️ In-person announcement' },
  { value: 'flyer', label: '📄 Printed flyer' },
  { value: 'text', label: '💬 Group text / SMS' },
]

export function Step9Communications() {
  const { data, updateData, goNext, goBack } = useWizard()

  function toggleMethod(value: string) {
    const current = data.notificationMethods || []
    if (current.includes(value)) {
      updateData({ notificationMethods: current.filter((m) => m !== value) })
    } else {
      updateData({ notificationMethods: [...current, value] })
    }
  }

  return (
    <StepCard
      icon="📢"
      title="Communications & Marketing"
      description="How will you spread the word? Good comms drives attendance and prevents confusion."
    >
      <div className="space-y-5">
        <FieldGroup label="How will you notify participants?" hint="Select all channels you'll use.">
          <div className="grid grid-cols-2 gap-2">
            {NOTIFICATION_METHODS.map(({ value, label }) => (
              <label key={value} className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50">
                <Checkbox
                  checked={(data.notificationMethods || []).includes(value)}
                  onCheckedChange={() => toggleMethod(value)}
                />
                <span className="text-sm text-gray-700">{label}</span>
              </label>
            ))}
          </div>
        </FieldGroup>

        <FieldGroup label="Does this event need a designed flyer?">
          <YesNo value={!!data.flyerNeeded} onChange={(v) => updateData({ flyerNeeded: v })} />
          {data.flyerNeeded && (
            <p className="text-xs text-gray-500 mt-1">A task to create and distribute the flyer will be scheduled 7 weeks before the event.</p>
          )}
        </FieldGroup>

        <FieldGroup
          label="Should this be posted to the council or district calendar?"
          hint="Helps avoid scheduling conflicts with other units and increases visibility."
        >
          <YesNo value={!!data.councilCalendarPost} onChange={(v) => updateData({ councilCalendarPost: v })} />
        </FieldGroup>

        <div className="bg-cyan-50 border border-cyan-200 rounded-lg p-4 text-sm text-cyan-800">
          <p className="font-medium mb-1">📬 Automatic communication tasks</p>
          <p>We'll schedule these for you based on your event date:</p>
          <ul className="mt-2 space-y-0.5 list-disc list-inside text-cyan-700">
            <li>Save-the-date announcement</li>
            <li>Detailed info packet to participants (2 weeks before)</li>
            <li>Final reminder (3 days before)</li>
          </ul>
        </div>
      </div>

      <NavButtons onBack={goBack} onNext={goNext} />
    </StepCard>
  )
}
