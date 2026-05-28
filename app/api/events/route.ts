import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { events, eventTasks, signupSlots } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { requireAuth } from '@/lib/auth'
import { generateTasks } from '@/lib/task-templates'
import { runMigrations } from '@/lib/db/migrate'
import { v4 as uuidv4 } from 'uuid'
import type { WizardData, EventType } from '@/types'

export async function GET() {
  try {
    await runMigrations()
    const { userId } = await requireAuth()
    const userEvents = await db.select().from(events).where(eq(events.userId, userId))
    return NextResponse.json(userEvents)
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}

export async function POST(req: NextRequest) {
  try {
    await runMigrations()
    const { userId } = await requireAuth()
    const data = (await req.json()) as Partial<WizardData>

    if (!data.name?.trim()) return NextResponse.json({ error: 'Event name is required' }, { status: 400 })
    if (!data.type) return NextResponse.json({ error: 'Event type is required' }, { status: 400 })
    if (!data.eventDate) return NextResponse.json({ error: 'Event date is required' }, { status: 400 })

    const eventDate = new Date(data.eventDate)
    const eventId = uuidv4()
    const now = Date.now()
    const publicToken = uuidv4()

    const newEvent = {
      id: eventId,
      userId,
      name: data.name.trim(),
      type: data.type,
      eventDate: eventDate.getTime(),
      endDate: data.endDate ? new Date(data.endDate).getTime() : null,
      location: data.venueName || null,
      venueAddress: data.venueAddress || null,
      description: data.description || null,
      expectedAttendees: (data.expectedScouts || 0) + (data.expectedAdults || 0) + (data.expectedFamilies || 0),
      status: 'planning' as const,
      wizardData: JSON.stringify(data),
      publicToken,
      createdAt: now,
      updatedAt: now,
    }

    await db.insert(events).values(newEvent)

    const generatedTasks = generateTasks(eventDate, data, data.type as EventType)
    for (const task of generatedTasks) {
      await db.insert(eventTasks).values({
        id: uuidv4(),
        eventId,
        templateId: task.templateId,
        category: task.category,
        name: task.name,
        description: task.description,
        dueDate: task.dueDate.getTime(),
        status: 'pending',
        priority: task.priority,
        notes: null,
        sortOrder: task.sortOrder,
        createdAt: now,
      })
    }

    for (let i = 0; i < (data.volunteerRoles || []).length; i++) {
      const role = data.volunteerRoles![i]
      await db.insert(signupSlots).values({
        id: uuidv4(),
        eventId,
        roleName: role.roleName,
        description: role.description || null,
        maxVolunteers: role.maxVolunteers,
        requirements: role.requirements || null,
        sortOrder: i,
        createdAt: now,
      })
    }

    return NextResponse.json({ eventId, publicToken })
  } catch (err: any) {
    if (err.message === 'Unauthorized') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    console.error(err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
