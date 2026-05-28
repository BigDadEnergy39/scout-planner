'use client'
import { useState, useMemo } from 'react'
import { useWizard } from '../WizardContext'
import { StepCard, NavButtons } from '../StepCard'
import { generateTasks, CATEGORY_LABELS, CATEGORY_COLORS, PRIORITY_COLORS, EVENT_TYPE_LABELS } from '@/lib/task-templates'
import { Badge } from '@/components/ui/badge'
import { format, subDays } from 'date-fns'
import { cn } from '@/lib/utils'
import type { EventType } from '@/types'

export function Step12Review({ onSubmit }: { onSubmit: () => Promise<void> }) {
  const { data, goBack } = useWizard()
  const [isLoading, setIsLoading] = useState(false)

  const tasks = useMemo(() => {
    if (!data.eventDate || !data.type) return []
    return generateTasks(new Date(data.eventDate), data, data.type as EventType)
  }, [data])

  const criticalTasks = tasks.filter((t) => t.priority === 'critical')
  const longestPole = tasks[0] // earliest deadline

  async function handleCreate() {
    setIsLoading(true)
    try {
      await onSubmit()
    } finally {
      setIsLoading(false)
    }
  }

  const totalAttendees = (data.expectedScouts || 0) + (data.expectedAdults || 0) + (data.expectedFamilies || 0)

  return (
    <div className="space-y-6">
      {/* Summary card */}
      <StepCard icon="🎯" title="Review Your Event Plan">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-500">Event Name</p>
            <p className="font-semibold text-gray-900">{data.name}</p>
          </div>
          <div>
            <p className="text-gray-500">Type</p>
            <p className="font-semibold text-gray-900">{EVENT_TYPE_LABELS[data.type as EventType] || data.type}</p>
          </div>
          <div>
            <p className="text-gray-500">Event Date</p>
            <p className="font-semibold text-gray-900">
              {data.eventDate ? format(new Date(data.eventDate), 'MMMM d, yyyy') : '—'}
              {data.endDate && data.endDate !== data.eventDate && ` – ${format(new Date(data.endDate), 'MMMM d, yyyy')}`}
            </p>
          </div>
          <div>
            <p className="text-gray-500">Expected Attendees</p>
            <p className="font-semibold text-gray-900">{totalAttendees} people</p>
          </div>
          {data.venueName && (
            <div className="col-span-2">
              <p className="text-gray-500">Venue</p>
              <p className="font-semibold text-gray-900">{data.venueName}{data.venueAddress ? ` — ${data.venueAddress}` : ''}</p>
            </div>
          )}
        </div>
      </StepCard>

      {/* Longest poles alert */}
      {longestPole && (
        <div className="bg-amber-50 border-l-4 border-amber-400 rounded-lg p-4">
          <p className="font-semibold text-amber-900 mb-2">🔴 Longest Poles in the Tent</p>
          <p className="text-amber-800 text-sm mb-3">
            These tasks have the furthest lead time and must be started first. Address these immediately after creating the event.
          </p>
          <div className="space-y-2">
            {criticalTasks.slice(0, 5).map((task) => (
              <div key={task.templateId} className="flex items-center justify-between text-sm">
                <span className="text-amber-900 font-medium">{task.name}</span>
                <span className="text-amber-700 text-xs bg-amber-100 px-2 py-0.5 rounded-full">
                  Due {format(task.dueDate, 'MMM d, yyyy')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Task list preview */}
      <StepCard icon="📋" title={`Generated Task Plan (${tasks.length} tasks)`}>
        <p className="text-sm text-gray-500 mb-4">
          Sorted by due date — longest poles first. All dates include cushion time.
        </p>
        <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
          {tasks.map((task, i) => (
            <div
              key={task.templateId}
              className={cn(
                'flex items-start gap-3 p-3 rounded-lg border text-sm',
                task.priority === 'critical' ? 'border-red-200 bg-red-50' : 'border-gray-100 bg-gray-50'
              )}
            >
              <div className={cn('mt-1.5 h-2.5 w-2.5 rounded-full flex-shrink-0', PRIORITY_COLORS[task.priority])} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-gray-900">{task.name}</span>
                  <span className={cn('text-xs px-1.5 py-0.5 rounded-full', CATEGORY_COLORS[task.category])}>
                    {CATEGORY_LABELS[task.category]}
                  </span>
                </div>
                <p className="text-gray-500 text-xs mt-0.5 truncate">{task.description}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-xs font-medium text-gray-700">{format(task.dueDate, 'MMM d')}</p>
                <p className="text-xs text-gray-400">{format(task.dueDate, 'yyyy')}</p>
              </div>
            </div>
          ))}
        </div>
      </StepCard>

      {/* Volunteer roles summary */}
      {(data.volunteerRoles || []).length > 0 && (
        <StepCard icon="🤝" title={`Volunteer Roles (${data.volunteerRoles!.length})`}>
          <div className="grid grid-cols-2 gap-2">
            {data.volunteerRoles!.map((role) => (
              <div key={role.id} className="text-sm border border-gray-100 rounded-lg p-2">
                <p className="font-medium text-gray-900">{role.roleName}</p>
                <p className="text-gray-500 text-xs">{role.maxVolunteers} volunteer{role.maxVolunteers !== 1 ? 's' : ''} needed</p>
              </div>
            ))}
          </div>
        </StepCard>
      )}

      <div className="bg-scout-green/5 border border-scout-green/20 rounded-lg p-4 text-sm text-gray-700">
        <p className="font-medium text-scout-green mb-1">✅ Ready to create your event plan?</p>
        <p>After creating, you can: assign volunteers to tasks, share the volunteer signup link, mark tasks complete, and set up email reminders.</p>
      </div>

      <NavButtons
        onBack={goBack}
        onNext={handleCreate}
        nextLabel="⚜️ Create Event Plan"
        isLoading={isLoading}
      />
    </div>
  )
}
