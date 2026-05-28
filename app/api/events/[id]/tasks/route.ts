import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { events, eventTasks, assignments, notificationQueue } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { requireAuth } from '@/lib/auth'
import { assignmentEmail } from '@/lib/email'
import { format, subDays } from 'date-fns'
import { v4 as uuidv4 } from 'uuid'

// PATCH — update task status / notes
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { userId } = await requireAuth()
    const { id } = await params
    const { taskId, ...updates } = await req.json()

    const [event] = await db.select().from(events).where(and(eq(events.id, id), eq(events.userId, userId))).limit(1)
    if (!event) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    await db.update(eventTasks).set(updates).where(and(eq(eventTasks.id, taskId), eq(eventTasks.eventId, id)))
    return NextResponse.json({ success: true })
  } catch (err: any) {
    if (err.message === 'Unauthorized') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST — assign someone to a task
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { userId, name: plannerName, email: plannerEmail } = await requireAuth()
    const { id } = await params
    const { taskId, volunteerName, volunteerEmail, volunteerPhone, notifyEmail, notifyDaysBefore } = await req.json()

    const [event] = await db.select().from(events).where(and(eq(events.id, id), eq(events.userId, userId))).limit(1)
    if (!event) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    const [task] = await db.select().from(eventTasks).where(eq(eventTasks.id, taskId)).limit(1)
    if (!task) return NextResponse.json({ error: 'Task not found' }, { status: 404 })

    const assignmentId = uuidv4()
    const now = Date.now()

    await db.insert(assignments).values({
      id: assignmentId,
      taskId,
      volunteerName,
      volunteerEmail: volunteerEmail || null,
      volunteerPhone: volunteerPhone || null,
      notifyEmail: notifyEmail ? 1 : 0,
      notifyDaysBefore: JSON.stringify(notifyDaysBefore || [7, 3, 1]),
      createdAt: now,
    })

    if (volunteerEmail && notifyEmail) {
      const daysArr: number[] = notifyDaysBefore || [7, 3, 1]
      const taskDueDate = new Date(task.dueDate)
      const eventDate = new Date(event.eventDate)

      const assignmentMsg = assignmentEmail({
        volunteerName,
        taskName: task.name,
        taskDescription: task.description || '',
        eventName: event.name,
        eventDate: format(eventDate, 'MMMM d, yyyy'),
        dueDate: format(taskDueDate, 'MMMM d, yyyy'),
        plannerName,
        plannerEmail,
      })

      await db.insert(notificationQueue).values({
        id: uuidv4(),
        type: 'assignment',
        recipientEmail: volunteerEmail,
        subject: assignmentMsg.subject,
        body: assignmentMsg.html,
        scheduledFor: now,
        status: 'pending',
        relatedTaskId: taskId,
        createdAt: now,
      })

      for (const days of daysArr) {
        const scheduledFor = subDays(taskDueDate, days).getTime()
        if (scheduledFor > now) {
          await db.insert(notificationQueue).values({
            id: uuidv4(),
            type: 'task_reminder',
            recipientEmail: volunteerEmail,
            subject: `Reminder: "${task.name}" due in ${days} day${days === 1 ? '' : 's'}`,
            body: `Hi ${volunteerName}, just a reminder that your task "${task.name}" for ${event.name} is due in ${days} day${days === 1 ? '' : 's'} (${format(taskDueDate, 'MMM d, yyyy')}).`,
            scheduledFor,
            status: 'pending',
            relatedTaskId: taskId,
            createdAt: now,
          })
        }
      }
    }

    return NextResponse.json({ assignmentId })
  } catch (err: any) {
    if (err.message === 'Unauthorized') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    console.error(err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE — remove an assignment
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { userId } = await requireAuth()
    const { id } = await params
    const { searchParams } = new URL(req.url)
    const assignmentId = searchParams.get('assignmentId')
    if (!assignmentId) return NextResponse.json({ error: 'assignmentId required' }, { status: 400 })

    const [event] = await db.select().from(events).where(and(eq(events.id, id), eq(events.userId, userId))).limit(1)
    if (!event) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    await db.delete(assignments).where(eq(assignments.id, assignmentId))
    return NextResponse.json({ success: true })
  } catch (err: any) {
    if (err.message === 'Unauthorized') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
