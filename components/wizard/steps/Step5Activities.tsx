'use client'
import { useWizard } from '../WizardContext'
import { StepCard, FieldGroup, YesNo, NavButtons } from '../StepCard'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'

export function Step5Activities() {
  const { data, updateData, goNext, goBack } = useWizard()

  return (
    <StepCard
      icon="🏕️"
      title="Activities & Program"
      description="What will scouts and attendees be doing? This shapes the materials, counselors, and schedule tasks."
    >
      <div className="space-y-5">
        <FieldGroup
          label="Main activities planned"
          hint="List the primary activities (hiking, crafts, games, ceremonies, competitions, etc.)"
        >
          <Textarea
            placeholder="e.g. Morning hike to Eagle Peak, lashing / campcraft station, campfire with skits and songs, service project cleaning trail"
            value={data.mainActivities || ''}
            onChange={(e) => updateData({ mainActivities: e.target.value })}
            rows={3}
          />
        </FieldGroup>

        <FieldGroup label="Will merit badge work be offered?">
          <YesNo value={!!data.meritBadgeWork} onChange={(v) => updateData({ meritBadgeWork: v })} />
        </FieldGroup>

        {data.meritBadgeWork && (
          <FieldGroup
            label="Which merit badges?"
            hint="We'll schedule tasks for confirming counselors and preparing materials."
          >
            <Input
              placeholder="e.g. First Aid, Cooking, Citizenship in the Community"
              value={(data.meritBadges || []).join(', ')}
              onChange={(e) =>
                updateData({ meritBadges: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })
              }
            />
            <p className="text-xs text-gray-500 mt-1">Separate multiple merit badges with commas</p>
          </FieldGroup>
        )}

        <FieldGroup
          label="Will there be special guests or outside speakers?"
          hint="Guest presenters, Eagle Scout candidates, district or council representatives"
        >
          <YesNo value={!!data.specialGuests} onChange={(v) => updateData({ specialGuests: v })} />
          {data.specialGuests && (
            <p className="text-xs text-gray-500 mt-1">
              A task to confirm guest attendance and travel details will be added 4 weeks before the event.
            </p>
          )}
        </FieldGroup>

        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 text-sm text-emerald-800">
          <p className="font-medium mb-1">💡 Program planning tip</p>
          <p>A detailed schedule helps volunteers know when they're needed. We'll add a task to create a minute-by-minute run-of-show 4 weeks before the event.</p>
        </div>
      </div>

      <NavButtons onBack={goBack} onNext={goNext} />
    </StepCard>
  )
}
