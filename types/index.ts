export type EventType =
  | 'camping'
  | 'day-activity'
  | 'service-project'
  | 'meeting'
  | 'fundraiser'
  | 'ceremony'
  | 'merit-badge'
  | 'other'

export type EventStatus = 'planning' | 'active' | 'completed' | 'cancelled'

export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'skipped'

export type TaskPriority = 'critical' | 'high' | 'normal' | 'low'

export type TaskCategory =
  | 'planning'
  | 'venue'
  | 'food'
  | 'logistics'
  | 'communications'
  | 'safety'
  | 'permissions'
  | 'leadership'
  | 'activities'
  | 'budget'
  | 'setup'
  | 'teardown'
  | 'followup'

export interface WizardData {
  // Step 1: Basics
  name: string
  type: EventType
  eventDate: string
  endDate?: string
  description?: string

  // Step 2: Venue
  venueType: 'indoor' | 'outdoor' | 'both'
  venueName?: string
  venueAddress?: string
  venueReservationNeeded: boolean
  venuePermitNeeded: boolean

  // Step 3: Attendance
  expectedScouts: number
  expectedAdults: number
  expectedFamilies: number
  ageGroups: string[]
  registrationRequired: boolean
  registrationDeadlineDays?: number

  // Step 4: Food
  mealsServed: boolean
  whichMeals: string[]
  cookingMethod: 'volunteers' | 'catering' | 'each-own' | 'mixed'
  dietaryConsiderations: boolean
  campCookingEquipment: boolean

  // Step 5: Activities
  mainActivities?: string
  meritBadgeWork: boolean
  meritBadges?: string[]
  specialGuests: boolean

  // Step 6: Setup
  setupHoursNeeded: number
  equipmentNeeded: string[]

  // Step 7: Safety
  permissionSlipsRequired: boolean
  medicalFormsRequired: boolean
  firstAidCoverage: boolean
  youthProtectionConfirmed: boolean

  // Step 8: Teardown
  teardownHoursNeeded: number

  // Step 9: Communications
  notificationMethods: string[]
  flyerNeeded: boolean
  councilCalendarPost: boolean

  // Step 10: Budget
  hasBudget: boolean
  estimatedCost?: number
  participantFee?: number
  budgetApprovalNeeded: boolean

  // Step 11: Volunteer Roles
  volunteerRoles: VolunteerRoleInput[]
}

export interface VolunteerRoleInput {
  id: string
  roleName: string
  description?: string
  maxVolunteers: number
  requirements?: string
}

export interface Event {
  id: string
  userId: string
  name: string
  type: EventType
  eventDate: number
  endDate: number | null
  location: string | null
  venueAddress: string | null
  description: string | null
  expectedAttendees: number | null
  status: EventStatus
  wizardData: string | null
  publicToken: string
  createdAt: number
  updatedAt: number
}

export interface EventTask {
  id: string
  eventId: string
  templateId: string | null
  category: TaskCategory
  name: string
  description: string | null
  dueDate: number
  status: TaskStatus
  priority: TaskPriority
  notes: string | null
  sortOrder: number
  createdAt: number
}

export interface Assignment {
  id: string
  taskId: string
  volunteerName: string
  volunteerEmail: string | null
  volunteerPhone: string | null
  notifyEmail: number
  notifyDaysBefore: string
  createdAt: number
}

export interface SignupSlot {
  id: string
  eventId: string
  roleName: string
  description: string | null
  maxVolunteers: number
  requirements: string | null
  sortOrder: number
  createdAt: number
}

export interface SignupRegistration {
  id: string
  slotId: string
  volunteerName: string
  volunteerEmail: string | null
  volunteerPhone: string | null
  notes: string | null
  confirmedAt: number | null
  createdAt: number
}

export interface TaskTemplate {
  id: string
  eventType: EventType | null
  category: TaskCategory
  name: string
  description: string | null
  daysBeforeEvent: number
  cushionDays: number
  isRequired: number
  sortOrder: number
}
