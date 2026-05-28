import { notFound } from 'next/navigation'
import { db } from '@/lib/db'
import { events, signupSlots, signupRegistrations } from '@/lib/db/schema'
import { eq, inArray } from 'drizzle-orm'
import { format } from 'date-fns'
import { PublicSignupForm } from './PublicSignupForm'

export default async function PublicSignupPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params

  const [event] = await db.select().from(events).where(eq(events.publicToken, token)).limit(1)
  if (!event) notFound()

  const slots = (await db.select().from(signupSlots).where(eq(signupSlots.eventId, event.id)))
    .sort((a, b) => a.sortOrder - b.sortOrder)

  const slotIds = slots.map((s) => s.id)
  const registrations = slotIds.length
    ? await db.select().from(signupRegistrations).where(inArray(signupRegistrations.slotId, slotIds))
    : []

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-scout-green text-white px-6 py-5">
        <div className="max-w-2xl mx-auto">
          <div className="text-3xl mb-2">⚜️</div>
          <h1 className="text-2xl font-bold">{event.name}</h1>
          <p className="text-scout-tan mt-1">
            📅 {format(new Date(event.eventDate), 'EEEE, MMMM d, yyyy')}
            {event.location && ` · 📍 ${event.location}`}
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-8">
        {event.description && (
          <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6 text-sm text-gray-700">
            {event.description}
          </div>
        )}

        {slots.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
            <div className="text-4xl mb-3">🙏</div>
            <h2 className="text-lg font-semibold text-gray-900 mb-1">No volunteer roles available</h2>
            <p className="text-gray-500 text-sm">The event organizer hasn't set up volunteer roles yet. Check back soon!</p>
          </div>
        ) : (
          <PublicSignupForm
            eventId={event.id}
            slots={slots as any}
            initialRegistrations={registrations as any}
          />
        )}
      </div>
    </div>
  )
}
