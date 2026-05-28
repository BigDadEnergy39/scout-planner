import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { events, eventTasks, assignments, signupSlots, signupRegistrations } from '@/lib/db/schema'
import { eq, and, inArray } from 'drizzle-orm'
import { requireAuth } from '@/lib/auth'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { userId } = await requireAuth()
    const { id } = await params

    const [event] = await db.select().from(events).where(and(eq(events.id, id), eq(events.userId, userId))).limit(1)
    if (!event) return NextResponse.json({ error: 'Not found' }, { status: 404 })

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

    return NextResponse.json({ event, tasks, assignments: allAssignments, slots, registrations })
  } catch (err: any) {
    if (err.message === 'Unauthorized') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { userId } = await requireAuth()
    const { id } = await params
    const body = await req.json()

    const [event] = await db.select().from(events).where(and(eq(events.id, id), eq(events.userId, userId))).limit(1)
    if (!event) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    await db.update(events).set({ ...body, updatedAt: Date.now() }).where(eq(events.id, id))
    return NextResponse.json({ success: true })
  } catch (err: any) {
    if (err.message === 'Unauthorized') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
