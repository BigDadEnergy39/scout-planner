'use client'
import { useState } from 'react'
import { format } from 'date-fns'
import Link from 'next/link'
import type { Event, EventTask, Assignment, SignupSlot, SignupRegistration } from '@/types'
import { TaskTimeline } from './TaskTimeline'
import { SignupPanel } from './SignupPanel'
import { EVENT_TYPE_LABELS } from '@/lib/task-templates'
import type { EventType } from '@/types'
import { cn } from '@/lib/utils'

interface Props {
  event: Event
  tasks: EventTask[]
  assignments: Assignment[]
  slots: SignupSlot[]
  registrations: SignupRegistration[]
  signupUrl: string
  plannerName: string
  plannerEmail: string
}

type Tab = 'tasks' | 'volunteers'

export function EventDetail({ event, tasks, assignments, slots, registrations, signupUrl, plannerName, plannerEmail }: Props) {
  const [tab, setTab] = useState<Tab>('tasks')
  const [localTasks, setLocalTasks] = useState(tasks)
  const [localAssignments, setLocalAssignments] = useState(assignments)

  const eventDate = new Date(event.eventDate)
  const daysUntil = Math.ceil((eventDate.getTime() - Date.now()) / 86400000)
  const completed = localTasks.filter((t) => t.status === 'completed').length
  const overdue = localTasks.filter((t) => t.status !== 'completed' && t.dueDate < Date.now()).length
  const pct = localTasks.length > 0 ? Math.round((completed / localTasks.length) * 100) : 0

  async function updateTaskStatus(taskId: string, status: string) {
    await fetch(`/api/events/${event.id}/tasks`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ taskId, status }),
    })
    setLocalTasks((prev) => prev.map((t) => t.id === taskId ? { ...t, status: status as any } : t))
  }

  async function addAssignment(taskId: string, assignment: { volunteerName: string; volunteerEmail: string; volunteerPhone: string; notifyDaysBefore: number[] }) {
    const res = await fetch(`/api/events/${event.id}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ taskId, ...assignment, notifyEmail: !!assignment.volunteerEmail }),
    })
    if (res.ok) {
      const { assignmentId } = await res.json()
      setLocalAssignments((prev) => [...prev, {
        id: assignmentId,
        taskId,
        volunteerName: assignment.volunteerName,
        volunteerEmail: assignment.volunteerEmail || null,
        volunteerPhone: assignment.volunteerPhone || null,
        notifyEmail: assignment.volunteerEmail ? 1 : 0,
        notifyDaysBefore: JSON.stringify(assignment.notifyDaysBefore),
        createdAt: Date.now(),
      }])
    }
  }

  async function removeAssignment(assignmentId: string) {
    await fetch(`/api/events/${event.id}/tasks?assignmentId=${assignmentId}`, { method: 'DELETE' })
    setLocalAssignments((prev) => prev.filter((a) => a.id !== assignmentId))
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Nav */}
      <nav className="bg-scout-green text-white px-6 py-4 shadow">
        <div className="max-w-5xl mx-auto flex items-center gap-3">
          <Link href="/dashboard" className="text-scout-tan hover:text-white text-sm">← Events</Link>
          <span className="text-scout-tan/50">|</span>
          <span className="text-sm">⚜️ Scout Event Planner</span>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-8">
        {/* Event header */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <h1 className="text-2xl font-bold text-gray-900">{event.name}</h1>
                <span className="text-xs bg-scout-green/10 text-scout-green px-2 py-0.5 rounded-full">
                  {EVENT_TYPE_LABELS[event.type as EventType] || event.type}
                </span>
              </div>
              <p className="text-gray-500 text-sm">
                📅 {format(eventDate, 'EEEE, MMMM d, yyyy')}
                {daysUntil > 0 && <span className="ml-2 text-orange-600 font-medium">{daysUntil} days away</span>}
                {daysUntil === 0 && <span className="ml-2 text-green-600 font-medium">Today!</span>}
              </p>
              {event.location && <p className="text-gray-500 text-sm mt-0.5">📍 {event.location}</p>}
              {event.venueAddress && <p className="text-gray-400 text-xs mt-0.5">{event.venueAddress}</p>}
              {event.description && <p className="text-gray-600 text-sm mt-2">{event.description}</p>}
            </div>

            <div className="text-right flex-shrink-0">
              <div className="text-3xl font-bold text-scout-green">{pct}%</div>
              <div className="text-xs text-gray-500">{completed}/{localTasks.length} tasks done</div>
              {overdue > 0 && (
                <div className="text-xs text-red-600 font-medium mt-1">{overdue} overdue</div>
              )}
            </div>
          </div>

          <div className="mt-4">
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-scout-green rounded-full transition-all" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-white border border-gray-200 rounded-xl p-1 w-fit">
          <button
            onClick={() => setTab('tasks')}
            className={cn(
              'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
              tab === 'tasks' ? 'bg-scout-green text-white' : 'text-gray-600 hover:bg-gray-100'
            )}
          >
            📋 Task Plan ({localTasks.length})
          </button>
          <button
            onClick={() => setTab('volunteers')}
            className={cn(
              'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
              tab === 'volunteers' ? 'bg-scout-green text-white' : 'text-gray-600 hover:bg-gray-100'
            )}
          >
            🤝 Volunteer Signups ({slots.length})
          </button>
        </div>

        {tab === 'tasks' && (
          <TaskTimeline
            eventId={event.id}
            eventDate={event.eventDate}
            tasks={localTasks}
            assignments={localAssignments}
            onUpdateStatus={updateTaskStatus}
            onAddAssignment={addAssignment}
            onRemoveAssignment={removeAssignment}
          />
        )}

        {tab === 'volunteers' && (
          <SignupPanel
            eventId={event.id}
            slots={slots}
            registrations={registrations}
            signupUrl={signupUrl}
          />
        )}
      </main>
    </div>
  )
}
