'use client'
import { useState } from 'react'
import type { SignupSlot, SignupRegistration } from '@/types'
import { cn } from '@/lib/utils'

interface Props {
  eventId: string
  slots: SignupSlot[]
  registrations: SignupRegistration[]
  signupUrl: string
}

export function SignupPanel({ eventId, slots, registrations, signupUrl, }: Props) {
  const [copied, setCopied] = useState(false)

  const regsBySlot = registrations.reduce((acc, r) => {
    if (!acc[r.slotId]) acc[r.slotId] = []
    acc[r.slotId].push(r)
    return acc
  }, {} as Record<string, SignupRegistration[]>)

  async function copyLink() {
    await navigator.clipboard.writeText(signupUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const totalNeeded = slots.reduce((sum, s) => sum + s.maxVolunteers, 0)
  const totalFilled = registrations.length

  return (
    <div className="space-y-6">
      {/* Share link */}
      <div className="bg-scout-green/5 border border-scout-green/20 rounded-xl p-5">
        <h3 className="font-semibold text-scout-green mb-1">📋 Volunteer Signup Link</h3>
        <p className="text-sm text-gray-600 mb-3">
          Share this link with anyone who might volunteer. No account required — they just pick a role and enter their name.
        </p>
        <div className="flex gap-2">
          <input
            readOnly
            value={signupUrl}
            className="flex-1 text-xs border border-gray-300 rounded-lg px-3 py-2 bg-white text-gray-600 truncate"
          />
          <button
            onClick={copyLink}
            className={cn(
              'px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap',
              copied ? 'bg-green-500 text-white' : 'bg-scout-green text-white hover:bg-scout-green/90'
            )}
          >
            {copied ? '✓ Copied!' : 'Copy Link'}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-scout-green">{slots.length}</div>
          <div className="text-xs text-gray-500">Roles defined</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-gray-900">{totalFilled}</div>
          <div className="text-xs text-gray-500">Signed up</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <div className={cn('text-2xl font-bold', totalNeeded - totalFilled > 0 ? 'text-orange-500' : 'text-green-500')}>
            {totalNeeded - totalFilled}
          </div>
          <div className="text-xs text-gray-500">Spots remaining</div>
        </div>
      </div>

      {/* Role list */}
      {slots.length === 0 ? (
        <div className="text-center py-8 bg-white rounded-xl border border-gray-200 text-gray-400 text-sm">
          No volunteer roles defined for this event.
        </div>
      ) : (
        <div className="space-y-3">
          {slots.map((slot) => {
            const slotRegs = regsBySlot[slot.id] || []
            const isFull = slotRegs.length >= slot.maxVolunteers

            return (
              <div key={slot.id} className="bg-white border border-gray-200 rounded-xl p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-semibold text-gray-900">{slot.roleName}</h4>
                    {slot.description && <p className="text-sm text-gray-500 mt-0.5">{slot.description}</p>}
                    {slot.requirements && (
                      <p className="text-xs text-orange-600 mt-0.5">⚠️ Requires: {slot.requirements}</p>
                    )}
                  </div>
                  <span className={cn(
                    'text-xs px-2 py-0.5 rounded-full whitespace-nowrap',
                    isFull ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                  )}>
                    {slotRegs.length}/{slot.maxVolunteers} filled
                  </span>
                </div>

                {slotRegs.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {slotRegs.map((reg) => (
                      <div key={reg.id} className="flex items-center gap-2 text-sm">
                        <span className="w-2 h-2 rounded-full bg-green-400 flex-shrink-0" />
                        <span className="font-medium">{reg.volunteerName}</span>
                        {reg.volunteerEmail && <span className="text-gray-400 text-xs">{reg.volunteerEmail}</span>}
                        {reg.volunteerPhone && <span className="text-gray-400 text-xs">{reg.volunteerPhone}</span>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
