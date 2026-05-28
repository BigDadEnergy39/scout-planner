'use client'
import { useState } from 'react'
import { useWizard } from '../WizardContext'
import { StepCard, FieldGroup, NavButtons } from '../StepCard'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Trash2, Plus } from 'lucide-react'
import type { VolunteerRoleInput } from '@/types'
import { v4 as uuidv4 } from 'uuid'

const DEFAULT_ROLES: Omit<VolunteerRoleInput, 'id'>[] = [
  { roleName: 'Event Coordinator', description: 'Overall event management and point of contact', maxVolunteers: 1 },
  { roleName: 'Setup Crew', description: 'Arrive early to set up tables, equipment, and signage', maxVolunteers: 4 },
  { roleName: 'Food Team Lead', description: 'Coordinate meal planning, shopping, and cooking crew', maxVolunteers: 1 },
  { roleName: 'Registration / Check-In', description: 'Staff the registration table and manage participant check-in', maxVolunteers: 2 },
  { roleName: 'Safety Officer / First Aid', description: 'Manage first aid station and respond to emergencies', maxVolunteers: 1 },
  { roleName: 'Activities Leader', description: 'Lead or facilitate the main activities and program', maxVolunteers: 2 },
  { roleName: 'Teardown Crew', description: 'Stay after event to tear down, clean up, and load equipment', maxVolunteers: 4 },
]

export function Step11Volunteers() {
  const { data, updateData, goNext, goBack } = useWizard()
  const [newRole, setNewRole] = useState('')

  const roles = data.volunteerRoles || []

  function addDefaultRoles() {
    const existing = roles.map((r) => r.roleName)
    const toAdd = DEFAULT_ROLES.filter((r) => !existing.includes(r.roleName)).map((r) => ({ ...r, id: uuidv4() }))
    updateData({ volunteerRoles: [...roles, ...toAdd] })
  }

  function addCustomRole() {
    if (!newRole.trim()) return
    updateData({
      volunteerRoles: [...roles, { id: uuidv4(), roleName: newRole.trim(), maxVolunteers: 1 }],
    })
    setNewRole('')
  }

  function removeRole(id: string) {
    updateData({ volunteerRoles: roles.filter((r) => r.id !== id) })
  }

  function updateRole(id: string, updates: Partial<VolunteerRoleInput>) {
    updateData({ volunteerRoles: roles.map((r) => (r.id === id ? { ...r, ...updates } : r)) })
  }

  return (
    <StepCard
      icon="🤝"
      title="Volunteer Roles"
      description="Define the roles that need to be filled. Volunteers can sign up via a public link you'll share after creating the event."
    >
      <div className="space-y-5">
        {roles.length === 0 && (
          <div className="text-center py-6 border-2 border-dashed border-gray-200 rounded-lg">
            <p className="text-gray-500 text-sm mb-3">No roles defined yet.</p>
            <Button variant="outline" onClick={addDefaultRoles}>
              <Plus className="h-4 w-4" />
              Add common Scouting event roles
            </Button>
          </div>
        )}

        {roles.length > 0 && (
          <div className="space-y-3">
            {roles.map((role) => (
              <div key={role.id} className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                <div className="flex items-start gap-3">
                  <div className="flex-1 space-y-2">
                    <Input
                      value={role.roleName}
                      onChange={(e) => updateRole(role.id, { roleName: e.target.value })}
                      className="font-medium bg-white"
                      placeholder="Role name"
                    />
                    <Input
                      value={role.description || ''}
                      onChange={(e) => updateRole(role.id, { description: e.target.value })}
                      className="text-sm bg-white"
                      placeholder="Description (optional)"
                    />
                    <div className="flex items-center gap-2">
                      <label className="text-xs text-gray-500 whitespace-nowrap">Max volunteers:</label>
                      <Input
                        type="number"
                        min={1}
                        value={role.maxVolunteers}
                        onChange={(e) => updateRole(role.id, { maxVolunteers: parseInt(e.target.value) || 1 })}
                        className="w-20 text-sm bg-white"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeRole(role.id)}
                    className="text-gray-400 hover:text-red-500 mt-1"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}

            <Button variant="outline" size="sm" onClick={addDefaultRoles} className="w-full">
              <Plus className="h-4 w-4" />
              Add common roles
            </Button>
          </div>
        )}

        {/* Custom role input */}
        <div className="flex gap-2">
          <Input
            placeholder="Add a custom role..."
            value={newRole}
            onChange={(e) => setNewRole(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addCustomRole()}
          />
          <Button variant="outline" onClick={addCustomRole} disabled={!newRole.trim()}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        <p className="text-xs text-gray-500">
          After creating the event, you'll get a shareable link that volunteers can use to sign up for these roles — no account required.
        </p>
      </div>

      <NavButtons onBack={goBack} onNext={goNext} nextLabel="Review Plan →" />
    </StepCard>
  )
}
