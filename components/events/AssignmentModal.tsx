'use client'
import { useState } from 'react'
import type { EventTask } from '@/types'
import { format } from 'date-fns'
import { CATEGORY_LABELS } from '@/lib/task-templates'

interface Props {
  task: EventTask
  onClose: () => void
  onSave: (data: { volunteerName: string; volunteerEmail: string; volunteerPhone: string; notifyDaysBefore: number[] }) => Promise<void>
}

export function AssignmentModal({ task, onClose, onSave }: Props) {
  const [form, setForm] = useState({ volunteerName: '', volunteerEmail: '', volunteerPhone: '' })
  const [notifyDays, setNotifyDays] = useState([7, 3, 1])
  const [saving, setSaving] = useState(false)

  const DAY_OPTIONS = [14, 7, 3, 1]

  function toggleDay(d: number) {
    setNotifyDays((prev) => prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort((a, b) => b - a))
  }

  async function handleSave() {
    if (!form.volunteerName.trim()) return
    setSaving(true)
    await onSave({ ...form, notifyDaysBefore: notifyDays })
    setSaving(false)
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
        <h2 className="font-bold text-lg text-gray-900 mb-1">Assign Someone</h2>
        <p className="text-sm text-gray-500 mb-4">
          Task: <strong>{task.name}</strong> — Due {format(new Date(task.dueDate), 'MMM d, yyyy')}
        </p>

        <div className="space-y-3">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Name *</label>
            <input
              type="text"
              value={form.volunteerName}
              onChange={(e) => setForm({ ...form, volunteerName: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-scout-green"
              placeholder="John Smith"
              autoFocus
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Email</label>
            <input
              type="email"
              value={form.volunteerEmail}
              onChange={(e) => setForm({ ...form, volunteerEmail: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-scout-green"
              placeholder="john@example.com"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Phone (optional)</label>
            <input
              type="tel"
              value={form.volunteerPhone}
              onChange={(e) => setForm({ ...form, volunteerPhone: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-scout-green"
              placeholder="(555) 123-4567"
            />
          </div>

          {form.volunteerEmail && (
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">Send email reminders before due date:</label>
              <div className="flex gap-2">
                {DAY_OPTIONS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleDay(d)}
                    className={`px-3 py-1.5 rounded-lg text-xs border transition-colors ${
                      notifyDays.includes(d)
                        ? 'bg-scout-green text-white border-scout-green'
                        : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    {d}d before
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-1">Assignment confirmation email will also be sent immediately.</p>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!form.volunteerName.trim() || saving}
            className="px-5 py-2 text-sm text-white bg-scout-green rounded-lg hover:bg-scout-green/90 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Assign'}
          </button>
        </div>
      </div>
    </div>
  )
}
