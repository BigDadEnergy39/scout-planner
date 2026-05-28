'use client'
import { useWizard } from '../WizardContext'
import { StepCard, FieldGroup, NavButtons } from '../StepCard'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { EVENT_TYPE_LABELS } from '@/lib/task-templates'
import type { EventType } from '@/types'

export function Step1Basics() {
  const { data, updateData, goNext } = useWizard()

  function handleNext() {
    if (!data.name?.trim()) { alert('Please enter an event name.'); return }
    if (!data.type) { alert('Please select an event type.'); return }
    if (!data.eventDate) { alert('Please select an event date.'); return }
    goNext()
  }

  return (
    <StepCard
      icon="📋"
      title="Event Basics"
      description="Let's start with the fundamentals. Everything else will be backdated from the event date you choose."
    >
      <div className="space-y-5">
        <FieldGroup label="Event Name *">
          <Input
            placeholder="e.g. Spring Camping Trip, Eagle Scout Court of Honor"
            value={data.name || ''}
            onChange={(e) => updateData({ name: e.target.value })}
          />
        </FieldGroup>

        <FieldGroup label="Event Type *" hint="This determines which planning tasks are recommended.">
          <Select value={data.type} onValueChange={(v) => updateData({ type: v as EventType })}>
            <SelectTrigger>
              <SelectValue placeholder="Select event type..." />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(EVENT_TYPE_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FieldGroup>

        <div className="grid grid-cols-2 gap-4">
          <FieldGroup
            label="Event Date *"
            hint="This is your anchor — all tasks are backdated from here."
          >
            <Input
              type="date"
              value={data.eventDate || ''}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => updateData({ eventDate: e.target.value })}
            />
          </FieldGroup>

          <FieldGroup label="End Date" hint="For multi-day events (optional).">
            <Input
              type="date"
              value={data.endDate || ''}
              min={data.eventDate || new Date().toISOString().split('T')[0]}
              onChange={(e) => updateData({ endDate: e.target.value })}
            />
          </FieldGroup>
        </div>

        <FieldGroup label="Brief Description" hint="Optional — helps remind you of the event's purpose.">
          <Textarea
            placeholder="What is this event about? What are the goals?"
            value={data.description || ''}
            onChange={(e) => updateData({ description: e.target.value })}
            rows={3}
          />
        </FieldGroup>

        {data.type && data.eventDate && (
          <div className="bg-scout-green/5 border border-scout-green/20 rounded-lg p-4 text-sm">
            <p className="font-medium text-scout-green mb-1">⚜️ About your event type</p>
            {data.type === 'camping' && (
              <p className="text-gray-600">Camping trips have the most lead time. Expect tasks starting up to 6 months out — things like reserving the campsite and getting committee approval.</p>
            )}
            {data.type === 'day-activity' && (
              <p className="text-gray-600">Day activities typically need 8–12 weeks of planning lead time for permits, food, and communications.</p>
            )}
            {data.type === 'service-project' && (
              <p className="text-gray-600">Service projects need extra lead time for site coordination, tool/supply gathering, and safety planning.</p>
            )}
            {data.type === 'meeting' && (
              <p className="text-gray-600">Meetings are simpler to plan — most tasks start 4–6 weeks out.</p>
            )}
            {data.type === 'fundraiser' && (
              <p className="text-gray-600">Fundraisers need early budget approval and permit lead time. Marketing should start 6+ weeks out.</p>
            )}
            {data.type === 'ceremony' && (
              <p className="text-gray-600">Ceremonies like Courts of Honor need venue booking, catering, and careful guest communication.</p>
            )}
            {data.type === 'merit-badge' && (
              <p className="text-gray-600">Merit badge workshops require early confirmation of registered counselors and pre-requisite tracking.</p>
            )}
            {data.type === 'other' && (
              <p className="text-gray-600">We'll apply a general set of planning tasks. You can add or remove tasks after reviewing.</p>
            )}
          </div>
        )}
      </div>

      <NavButtons onNext={handleNext} />
    </StepCard>
  )
}
