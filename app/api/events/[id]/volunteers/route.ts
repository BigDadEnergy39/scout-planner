import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { events, signupSlots, signupRegistrations, notificationQueue } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { requireAuth } from '@/lib/auth'
import { signupConfirmationEmail } from '@/lib/email'
import { format } from 'date-fns'
import { v4 as uuidv4 } from 'uuid'

// POST — public volunteer signup (no auth required)
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { slotId, volunteerName, volunteerEmail, volunteerPhone, notes } = await req.json()

  const [slot] = await db.select().from(signupSlots).where(eq(signupSlots.id, slotId)).limit(1)
  if (!slot) return NextResponse.json({ error: 'Slot not found' }, { status: 404 })

  const [event] = await db.select().from(events).where(eq(events.id, slot.eventId)).limit(1)
  if (!event) return NextResponse.json({ error: 'Event not found' }, { status: 404 })

  const existing = await db.select().from(signupRegistrations).where(eq(signupRegistrations.slotId, slotId))
  if (existing.length >= slot.maxVolunteers) {
    return NextResponse.json({ error: 'This role is already full.' }, { status: 409 })
  }

  const regId = uuidv4()
  const now = Date.now()

  await db.insert(signupRegistrations).values({
    id: regId,
    slotId,
    volunteerName,
    volunteerEmail: volunteerEmail || null,
    volunteerPhone: volunteerPhone || null,
    notes: notes || null,
    confirmedAt: now,
    createdAt: now,
  })

  if (volunteerEmail) {
    const emailContent = signupConfirmationEmail({
      volunteerName,
      roleName: slot.roleName,
      roleDescription: slot.description || '',
      eventName: event.name,
      eventDate: format(new Date(event.eventDate), 'MMMM d, yyyy'),
      location: event.venueAddress || event.location || 'TBD',
      plannerName: 'Event Organizer',
      plannerEmail: 'see event details',
    })

    await db.insert(notificationQueue).values({
      id: uuidv4(),
      type: 'signup_confirm',
      recipientEmail: volunteerEmail,
      subject: emailContent.subject,
      body: emailContent.html,
      scheduledFor: now,
      status: 'pending',
      relatedTaskId: null,
      createdAt: now,
    })
  }

  return NextResponse.json({ registrationId: regId })
}

// DELETE — remove a registration (planner only)
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { userId } = await requireAuth()
    const { id } = await params
    const { searchParams } = new URL(req.url)
    const regId = searchParams.get('regId')
    if (!regId) return NextResponse.json({ error: 'regId required' }, { status: 400 })

    const [event] = await db.select().from(events).where(and(eq(events.id, id), eq(events.userId, userId))).limit(1)
    if (!event) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    await db.delete(signupRegistrations).where(eq(signupRegistrations.id, regId))
    return NextResponse.json({ success: true })
  } catch (err: any) {
    if (err.message === 'Unauthorized') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
