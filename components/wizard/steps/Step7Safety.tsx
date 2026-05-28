'use client'
import { useWizard } from '../WizardContext'
import { StepCard, FieldGroup, YesNo, NavButtons } from '../StepCard'
import { cn } from '@/lib/utils'

export function Step7Safety() {
  const { data, updateData, goNext, goBack } = useWizard()

  return (
    <StepCard
      icon="🛡️"
      title="Safety & Permissions"
      description="BSA has specific requirements for outings. Let's make sure nothing is missed — these are non-negotiable."
    >
      <div className="space-y-5">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-800 mb-2">
          <p className="font-semibold mb-1">⚠️ BSA Requirements Reminder</p>
          <ul className="list-disc list-inside space-y-1 text-red-700">
            <li>Two-deep leadership required at all Scouting events</li>
            <li>All attending adults must have current Youth Protection Training</li>
            <li>BSA tour/activity plan required for most outings</li>
          </ul>
        </div>

        <FieldGroup label="Are permission slips required?" hint="Most events with minors require a signed permission slip from a parent/guardian.">
          <YesNo value={!!data.permissionSlipsRequired} onChange={(v) => updateData({ permissionSlipsRequired: v })} />
        </FieldGroup>

        <FieldGroup
          label="Are BSA Annual Health & Medical Records required?"
          hint="Parts A & B for day events. Parts A, B & C for overnight events over 72 hrs (requires physician signature)."
        >
          <YesNo value={!!data.medicalFormsRequired} onChange={(v) => updateData({ medicalFormsRequired: v })} />
        </FieldGroup>

        <FieldGroup
          label="Will trained First Aid / CPR coverage be in place?"
          hint="At least one Wilderness First Aid certified adult for backcountry trips."
        >
          <YesNo value={!!data.firstAidCoverage} onChange={(v) => updateData({ firstAidCoverage: v })} />
          {!data.firstAidCoverage && (
            <p className="text-xs text-orange-600 mt-1">
              A task to arrange first aid coverage will be added. This is critical and should not be skipped.
            </p>
          )}
        </FieldGroup>

        <FieldGroup label="Have you confirmed Youth Protection compliance for all adult attendees?">
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              id="yp-confirm"
              checked={!!data.youthProtectionConfirmed}
              onChange={(e) => updateData({ youthProtectionConfirmed: e.target.checked })}
              className="mt-0.5 h-4 w-4 accent-scout-green"
            />
            <label htmlFor="yp-confirm" className="text-sm text-gray-700">
              I understand that all attending adults must have current YPT before the event. We'll verify this 30 days out.
            </label>
          </div>
        </FieldGroup>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
          <p className="font-medium mb-1">🔒 A BSA tour/activity plan task will always be included</p>
          <p>This is required for most Scouting outings and should be submitted 21+ days before the event.</p>
        </div>
      </div>

      <NavButtons onBack={goBack} onNext={goNext} />
    </StepCard>
  )
}
