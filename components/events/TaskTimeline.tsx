'use client'
import { useState } from 'react'
import { format } from 'date-fns'
import type { EventTask, Assignment } from '@/types'
import { CATEGORY_LABELS, CATEGORY_COLORS, PRIORITY_COLORS } from '@/lib/task-templates'
import { getTaskUrgency, URGENCY_STYLES, URGENCY_BADGE, daysUntilLabel } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { AssignmentModal } from './AssignmentModal'

interface Props {
  eventId: string
  eventDate: number
  tasks: EventTask[]
  assignments: Assignment[]
  onUpdateStatus: (taskId: string, status: string) => void
  onAddAssignment: (taskId: string, data: { volunteerName: string; volunteerEmail: string; volunteerPhone: string; notifyDaysBefore: number[] }) => Promise<void>
  onRemoveAssignment: (assignmentId: string) => Promise<void>
}

type FilterStatus = 'all' | 'pending' | 'overdue' | 'completed'

export function TaskTimeline({ eventId, eventDate, tasks, assignments, onUpdateStatus, onAddAssignment, onRemoveAssignment }: Props) {
  const [filter, setFilter] = useState<FilterStatus>('all')
  const [selectedTask, setSelectedTask] = useState<EventTask | null>(null)
  const [expandedTask, setExpandedTask] = useState<string | null>(null)

  const assignmentsByTask = assignments.reduce((acc, a) => {
    if (!acc[a.taskId]) acc[a.taskId] = []
    acc[a.taskId].push(a)
    return acc
  }, {} as Record<string, Assignment[]>)

  const filteredTasks = tasks.filter((t) => {
    if (filter === 'all') return true
    if (filter === 'completed') return t.status === 'completed'
    if (filter === 'overdue') return t.status !== 'completed' && t.dueDate < Date.now()
    if (filter === 'pending') return t.status !== 'completed' && t.dueDate >= Date.now()
    return true
  })

  const overdueTasks = tasks.filter((t) => t.status !== 'completed' && t.dueDate < Date.now())
  const completedTasks = tasks.filter((t) => t.status === 'completed')

  const FILTERS: { value: FilterStatus; label: string; count: number }[] = [
    { value: 'all', label: 'All', count: tasks.length },
    { value: 'overdue', label: '🚨 Overdue', count: overdueTasks.length },
    { value: 'pending', label: 'Upcoming', count: tasks.length - completedTasks.length - overdueTasks.length },
    { value: 'completed', label: '✓ Done', count: completedTasks.length },
  ]

  return (
    <div>
      {/* Filter bar */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {FILTERS.map(({ value, label, count }) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-sm transition-colors',
              filter === value
                ? 'bg-scout-green text-white font-medium'
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            )}
          >
            {label} <span className="ml-1 opacity-75">({count})</span>
          </button>
        ))}
      </div>

      {overdueTasks.length > 0 && filter !== 'completed' && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-800">
          🚨 <strong>{overdueTasks.length} task{overdueTasks.length !== 1 ? 's are' : ' is'} overdue</strong> — address these immediately.
        </div>
      )}

      {/* Task list */}
      <div className="space-y-2">
        {filteredTasks.map((task) => {
          const urgency = getTaskUrgency(task.dueDate)
          const taskAssignments = assignmentsByTask[task.id] || []
          const isExpanded = expandedTask === task.id
          const isCompleted = task.status === 'completed'

          return (
            <div
              key={task.id}
              className={cn(
                'bg-white rounded-xl border-2 transition-all',
                isCompleted ? 'border-gray-100 opacity-60' : URGENCY_STYLES[urgency]
              )}
            >
              <div
                className="flex items-start gap-3 p-4 cursor-pointer"
                onClick={() => setExpandedTask(isExpanded ? null : task.id)}
              >
                {/* Status toggle */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onUpdateStatus(task.id, isCompleted ? 'pending' : 'completed')
                  }}
                  className={cn(
                    'mt-0.5 h-5 w-5 rounded-full border-2 flex-shrink-0 transition-colors flex items-center justify-center',
                    isCompleted
                      ? 'bg-green-500 border-green-500 text-white'
                      : 'border-gray-300 hover:border-scout-green'
                  )}
                >
                  {isCompleted && <span className="text-xs">✓</span>}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-2 flex-wrap">
                    <span className={cn('font-medium text-sm', isCompleted ? 'line-through text-gray-400' : 'text-gray-900')}>
                      {task.name}
                    </span>
                    <span className={cn('text-xs px-1.5 py-0.5 rounded-full', CATEGORY_COLORS[task.category as import('@/types').TaskCategory])}>
                      {CATEGORY_LABELS[task.category as import('@/types').TaskCategory]}
                    </span>
                    {!isCompleted && (
                      <span className={cn('text-xs px-1.5 py-0.5 rounded-full', URGENCY_BADGE[urgency])}>
                        {daysUntilLabel(task.dueDate)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-gray-500">Due {format(new Date(task.dueDate), 'MMM d, yyyy')}</span>
                    {taskAssignments.length > 0 && (
                      <span className="text-xs text-green-600">
                        👤 {taskAssignments.map((a) => a.volunteerName).join(', ')}
                      </span>
                    )}
                  </div>
                </div>

                <div className={cn('h-2 w-2 rounded-full flex-shrink-0 mt-2', PRIORITY_COLORS[task.priority])} title={`${task.priority} priority`} />
              </div>

              {/* Expanded details */}
              {isExpanded && (
                <div className="px-4 pb-4 border-t border-gray-100 pt-3 space-y-3">
                  {task.description && (
                    <p className="text-sm text-gray-600">{task.description}</p>
                  )}

                  {/* Assignments */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Assigned To</span>
                      <button
                        onClick={() => setSelectedTask(task)}
                        className="text-xs text-scout-green hover:underline"
                      >
                        + Add person
                      </button>
                    </div>
                    {taskAssignments.length === 0 ? (
                      <p className="text-xs text-gray-400 italic">No one assigned yet</p>
                    ) : (
                      <div className="space-y-1">
                        {taskAssignments.map((a) => (
                          <div key={a.id} className="flex items-center justify-between text-sm">
                            <div>
                              <span className="font-medium">{a.volunteerName}</span>
                              {a.volunteerEmail && <span className="text-gray-500 ml-2 text-xs">{a.volunteerEmail}</span>}
                            </div>
                            <button
                              onClick={() => onRemoveAssignment(a.id)}
                              className="text-xs text-gray-400 hover:text-red-500"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Notes */}
                  {task.notes && (
                    <p className="text-xs text-gray-500 bg-gray-50 rounded p-2">{task.notes}</p>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {filteredTasks.length === 0 && (
        <div className="text-center py-8 text-gray-400 text-sm">No tasks in this filter.</div>
      )}

      {/* Assignment modal */}
      {selectedTask && (
        <AssignmentModal
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onSave={async (data) => {
            await onAddAssignment(selectedTask.id, data)
            setSelectedTask(null)
          }}
        />
      )}
    </div>
  )
}
