'use client'
import { useState } from 'react'
import type { SignupSlot, SignupRegistration } from '@/types'
import { cn } from '@/lib/utils'

interface Props {
  eventId: string
  slots: SignupSlot[]
  initialRegistrations: SignupRegistration[]
}

interface FormData {
  volunteerName: string
  volunteerEmail: string
  volunteerPhone: string
  notes: string
}

export function PublicSignupForm({ eventId, slots, initialRegistrations }: Props) {
  const [registrations, setRegistrations] = useState(initialRegistrations)
  const [selectedSlot, setSelectedSlot] = useState<SignupSlot | null>(null)
  const [form, setForm] = useState<FormData>({ volunteerName: '', volunteerEmail: '', volunteerPhone: '', notes: '' })
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)
  const [error, setError] = useState('')

  const regsBySlot = registrations.reduce((acc, r) => {
    if (!acc[r.slotId]) acc[r.slotId] = []
    acc[r.slotId].push(r)
    return acc
  }, {} as Record<string, SignupRegistration[]>)

  const totalNeeded = slots.reduce((sum, s) => sum + s.maxVolunteers, 0)
  const totalFilled = registrations.length

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedSlot || !form.volunteerName.trim()) return
    setError('')
    setSaving(true)

    const res = await fetch(`/api/events/${eventId}/volunteers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slotId: selectedSlot.id,
        ...form,
      }),
    })

    const data = await res.json()
    setSaving(false)

    if (!res.ok) {
      setError(data.error || 'Signup failed. Please try again.')
      return
    }

    const newReg: SignupRegistration = {
      id: data.registrationId,
      slotId: selectedSlot.id,
      volunteerName: form.volunteerName,
      volunteerEmail: form.volunteerEmail || null,
      volunteerPhone: form.volunteerPhone || null,
      notes: form.notes || null,
      confirmedAt: Date.now(),
      createdAt: Date.now(),
    }

    setRegistrations((prev) => [...prev, newReg])
    setSuccess(`Thank you, ${form.volunteerName}! You're signed up as ${selectedSlot.roleName}.${form.volunteerEmail ? ' A confirmation email is on its way.' : ''}`)
    setSelectedSlot(null)
    setForm({ volunteerName: '', volunteerEmail: '', volunteerPhone: '', notes: '' })
  }

  if (success) {
    return (
      <div className="text-center py-12 bg-white rounded-xl border border-green-200">
        <div className="text-5xl mb-4">🎉</div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">You're signed up!</h2>
        <p className="text-gray-600 text-sm max-w-sm mx-auto mb-6">{success}</p>
        <button
          onClick={() => setSuccess(null)}
          className="text-sm text-scout-green hover:underline"
        >
          Sign up for another role
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-lg font-bold text-gray-900">Volunteer Roles</h2>
        <span className="text-sm text-gray-500">{totalFilled} of {totalNeeded} spots filled</span>
      </div>

      {/* Role cards */}
      <div className="space-y-3">
        {slots.map((slot) => {
          const slotRegs = regsBySlot[slot.id] || []
          const isFull = slotRegs.length >= slot.maxVolunteers

          return (
            <div
              key={slot.id}
              className={cn(
                'bg-white border-2 rounded-xl p-4 transition-colors',
                selectedSlot?.id === slot.id ? 'border-scout-green' : 'border-gray-200',
                isFull ? 'opacity-60' : 'hover:border-gray-300 cursor-pointer'
              )}
              onClick={() => !isFull && setSelectedSlot(selectedSlot?.id === slot.id ? null : slot)}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{slot.roleName}</h3>
                  {slot.description && <p className="text-sm text-gray-500 mt-0.5">{slot.description}</p>}
                  {slot.requirements && (
                    <p className="text-xs text-orange-600 mt-1">⚠️ Requires: {slot.requirements}</p>
                  )}
                  {slotRegs.length > 0 && (
                    <p className="text-xs text-green-600 mt-1">
                      ✓ {slotRegs.map((r) => r.volunteerName).join(', ')} signed up
                    </p>
                  )}
                </div>
                <span className={cn(
                  'text-xs px-2 py-0.5 rounded-full whitespace-nowrap ml-3 flex-shrink-0',
                  isFull ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                )}>
                  {isFull ? 'Full' : `${slot.maxVolunteers - slotRegs.length} spot${slot.maxVolunteers - slotRegs.length !== 1 ? 's' : ''} open`}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Signup form */}
      {selectedSlot && (
        <div className="bg-scout-green/5 border border-scout-green/30 rounded-xl p-5 mt-4">
          <h3 className="font-semibold text-gray-900 mb-4">Sign up as: <span className="text-scout-green">{selectedSlot.roleName}</span></h3>

          <form onSubmit={handleSignup} className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Your Name *</label>
              <input
                type="text"
                required
                value={form.volunteerName}
                onChange={(e) => setForm({ ...form, volunteerName: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-scout-green"
                placeholder="Jane Smith"
                autoFocus
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email (for confirmation)</label>
              <input
                type="email"
                value={form.volunteerEmail}
                onChange={(e) => setForm({ ...form, volunteerEmail: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-scout-green"
                placeholder="jane@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone (optional)</label>
              <input
                type="tel"
                value={form.volunteerPhone}
                onChange={(e) => setForm({ ...form, volunteerPhone: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-scout-green"
                placeholder="(555) 123-4567"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes / questions (optional)</label>
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-scout-green"
                rows={2}
                placeholder="Any questions or special circumstances?"
              />
            </div>

            {error && <p className="text-red-600 text-sm bg-red-50 rounded p-2">{error}</p>}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setSelectedSlot(null)}
                className="flex-1 py-2.5 text-sm text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || !form.volunteerName.trim()}
                className="flex-1 py-2.5 text-sm text-white bg-scout-green rounded-lg hover:bg-scout-green/90 disabled:opacity-50 font-medium"
              >
                {saving ? 'Signing up...' : 'Confirm Sign Up'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
