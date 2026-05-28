import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { db } from '@/lib/db'
import { events, eventTasks } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import Link from 'next/link'
import { format } from 'date-fns'
import { runMigrations } from '@/lib/db/migrate'
import { EVENT_TYPE_LABELS } from '@/lib/task-templates'
import type { EventType } from '@/types'

export default async function DashboardPage() {
  await runMigrations()
  const session = await getSession()
  if (!session.userId) redirect('/login')

  const userEvents = (await db.select().from(events).where(eq(events.userId, session.userId)))
    .sort((a, b) => b.createdAt - a.createdAt)

  const taskStats = await Promise.all(
    userEvents.map(async (event) => {
      const tasks = await db.select().from(eventTasks).where(eq(eventTasks.eventId, event.id))
      const completed = tasks.filter((t) => t.status === 'completed').length
      const overdue = tasks.filter((t) => t.status !== 'completed' && t.dueDate < Date.now()).length
      const urgent = tasks.filter((t) => {
        const days = Math.ceil((t.dueDate - Date.now()) / 86400000)
        return t.status !== 'completed' && days >= 0 && days <= 7
      }).length
      return { eventId: event.id, total: tasks.length, completed, overdue, urgent }
    })
  )

  const statsMap = Object.fromEntries(taskStats.map((s) => [s.eventId, s]))

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-scout-green text-white px-6 py-4 shadow">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">⚜️</span>
            <span className="font-bold text-lg">Scout Event Planner</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-scout-tan">Welcome, {session.name}</span>
            <form action="/api/auth/logout" method="post">
              <button type="submit" className="text-xs text-scout-tan hover:text-white">Sign out</button>
            </form>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Your Events</h1>
            <p className="text-gray-500 text-sm mt-0.5">{userEvents.length} event{userEvents.length !== 1 ? 's' : ''} planned</p>
          </div>
          <Link
            href="/events/new"
            className="bg-scout-green text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-scout-green/90 flex items-center gap-2"
          >
            + New Event
          </Link>
        </div>

        {userEvents.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
            <div className="text-5xl mb-4">⚜️</div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">No events yet</h2>
            <p className="text-gray-500 mb-6 max-w-sm mx-auto">
              Start by creating your first event. The wizard will walk you through every planning step.
            </p>
            <Link
              href="/events/new"
              className="bg-scout-green text-white px-6 py-3 rounded-lg text-sm font-medium hover:bg-scout-green/90"
            >
              Plan Your First Event
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {userEvents.map((event) => {
              const stats = statsMap[event.id]
              const pct = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0
              const eventDate = new Date(event.eventDate)
              const daysUntil = Math.ceil((eventDate.getTime() - Date.now()) / 86400000)

              return (
                <Link
                  key={event.id}
                  href={`/events/${event.id}`}
                  className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md hover:border-scout-green/30 transition-all flex items-start justify-between gap-4"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="font-semibold text-gray-900 text-lg">{event.name}</h3>
                      <span className="text-xs bg-scout-green/10 text-scout-green px-2 py-0.5 rounded-full">
                        {EVENT_TYPE_LABELS[event.type as EventType] || event.type}
                      </span>
                    </div>
                    <p className="text-gray-500 text-sm">
                      📅 {format(eventDate, 'MMMM d, yyyy')}
                      {daysUntil > 0 ? ` — ${daysUntil} days away` : daysUntil === 0 ? ' — Today!' : ' — Past event'}
                    </p>
                    {event.location && <p className="text-gray-500 text-sm mt-0.5">📍 {event.location}</p>}

                    <div className="flex items-center gap-4 mt-3">
                      <div className="flex-1">
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-scout-green rounded-full transition-all" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                      <span className="text-xs text-gray-500 whitespace-nowrap">
                        {stats.completed}/{stats.total} tasks done
                      </span>
                    </div>

                    <div className="flex gap-3 mt-2">
                      {stats.overdue > 0 && (
                        <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">
                          {stats.overdue} overdue
                        </span>
                      )}
                      {stats.urgent > 0 && (
                        <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-medium">
                          {stats.urgent} due this week
                        </span>
                      )}
                      {stats.overdue === 0 && stats.urgent === 0 && stats.completed === stats.total && stats.total > 0 && (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                          ✓ All tasks complete
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-gray-400 text-sm">→</div>
                </Link>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
