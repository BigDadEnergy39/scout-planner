import { redirect, notFound } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { db } from '@/lib/db'
import { events, eventTasks, assignments, signupSlots, signupRegistrations } from '@/lib/db/schema'
import { eq, and, inArray } from 'drizzle-orm'
import { EventDetail } from '@/components/events/EventDetail'

export default async function EventPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession()
  if (!session.userId) redirect('/login')

  const { id } = await params

  const [event] = await db.select().from(events).where(and(eq(events.id, id), eq(events.userId, session.userId))).limit(1)
  if (!event) notFound()

  const tasks = (await db.select().from(eventTasks).where(eq(eventTasks.eventId, id)))
    .sort((a, b) => a.sortOrder - b.sortOrder)

  const taskIds = tasks.map((t) => t.id)
  const allAssignments = taskIds.length
    ? await db.select().from(assignments).where(inArray(assignments.taskId, taskIds))
    : []

  const slots = await db.select().from(signupSlots).where(eq(signupSlots.eventId, id))
  const slotIds = slots.map((s) => s.id)
  const registrations = slotIds.length
    ? await db.select().from(signupRegistrations).where(inArray(signupRegistrations.slotId, slotIds))
    : []

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const signupUrl = `${appUrl}/signup/${event.publicToken}`

  return (
    <EventDetail
      event={event as any}
      tasks={tasks as any}
      assignments={allAssignments as any}
      slots={slots as any}
      registrations={registrations as any}
      signupUrl={signupUrl}
      plannerName={session.name}
      plannerEmail={session.email}
    />
  )
}
