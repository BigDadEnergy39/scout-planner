'use client'
import React, { createContext, useContext, useState } from 'react'
import type { WizardData } from '@/types'

const DEFAULT_WIZARD_DATA: Partial<WizardData> = {
  venueType: 'outdoor',
  venueReservationNeeded: false,
  venuePermitNeeded: false,
  expectedScouts: 20,
  expectedAdults: 5,
  expectedFamilies: 0,
  ageGroups: [],
  registrationRequired: true,
  mealsServed: false,
  whichMeals: [],
  cookingMethod: 'volunteers',
  dietaryConsiderations: true,
  campCookingEquipment: false,
  meritBadgeWork: false,
  specialGuests: false,
  setupHoursNeeded: 2,
  equipmentNeeded: [],
  permissionSlipsRequired: true,
  medicalFormsRequired: false,
  firstAidCoverage: true,
  youthProtectionConfirmed: false,
  teardownHoursNeeded: 1,
  notificationMethods: ['email'],
  flyerNeeded: false,
  councilCalendarPost: false,
  hasBudget: false,
  budgetApprovalNeeded: false,
  volunteerRoles: [],
}

interface WizardContextValue {
  step: number
  totalSteps: number
  data: Partial<WizardData>
  setStep: (s: number) => void
  updateData: (updates: Partial<WizardData>) => void
  goNext: () => void
  goBack: () => void
}

const WizardContext = createContext<WizardContextValue | null>(null)

export const TOTAL_STEPS = 12

export function WizardProvider({ children }: { children: React.ReactNode }) {
  const [step, setStep] = useState(1)
  const [data, setData] = useState<Partial<WizardData>>(DEFAULT_WIZARD_DATA)

  function updateData(updates: Partial<WizardData>) {
    setData((prev) => ({ ...prev, ...updates }))
  }

  function goNext() {
    setStep((s) => Math.min(s + 1, TOTAL_STEPS))
  }

  function goBack() {
    setStep((s) => Math.max(s - 1, 1))
  }

  return (
    <WizardContext.Provider value={{ step, totalSteps: TOTAL_STEPS, data, setStep, updateData, goNext, goBack }}>
      {children}
    </WizardContext.Provider>
  )
}

export function useWizard() {
  const ctx = useContext(WizardContext)
  if (!ctx) throw new Error('useWizard must be used inside WizardProvider')
  return ctx
}
