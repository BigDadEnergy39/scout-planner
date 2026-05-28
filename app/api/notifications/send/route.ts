import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { notificationQueue } from '@/lib/db/schema'
import { eq, lte, and } from 'drizzle-orm'
import { sendEmail } from '@/lib/email'

export async function POST(req: NextRequest) {
  const secret = process.env.CRON_SECRET
  if (secret) {
    const auth = req.headers.get('authorization')
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
  }

  const now = Date.now()
  const pending = await db
    .select()
    .from(notificationQueue)
    .where(and(eq(notificationQueue.status, 'pending'), lte(notificationQueue.scheduledFor, now)))
    .limit(50)

  let sent = 0
  let failed = 0

  for (const notification of pending) {
    if (!notification.recipientEmail) continue

    const result = await sendEmail({
      to: notification.recipientEmail,
      subject: notification.subject,
      html: notification.body,
    })

    await db
      .update(notificationQueue)
      .set(result.success ? { status: 'sent', sentAt: Date.now() } : { status: 'failed' })
      .where(eq(notificationQueue.id, notification.id))

    result.success ? sent++ : failed++
  }

  return NextResponse.json({ processed: pending.length, sent, failed })
}

export async function GET() {
  const pending = await db
    .select()
    .from(notificationQueue)
    .where(eq(notificationQueue.status, 'pending'))

  return NextResponse.json({
    pendingCount: pending.length,
    nextDue: pending.length > 0
      ? new Date(Math.min(...pending.map((n) => n.scheduledFor))).toISOString()
      : null,
  })
}
