import { addDays, subDays } from 'date-fns'
import type { EventType, TaskCategory, TaskPriority, WizardData } from '@/types'

export interface TaskTemplate {
  id: string
  name: string
  description: string
  category: TaskCategory
  // Days before event (positive = before, negative would be after — we keep it positive for clarity)
  daysBeforeEvent: number
  cushionDays: number // extra buffer already built into daysBeforeEvent
  priority: TaskPriority
  // Which event types this applies to (empty = all types)
  appliesToTypes: EventType[]
  // Whether to include based on wizard answers
  condition?: (data: Partial<WizardData>) => boolean
}

// ─── MASTER TASK TEMPLATE LIBRARY ────────────────────────────────────────────
// Sorted descending by daysBeforeEvent ("longest poles" first).
// All times include cushion — e.g. "reserve venue" at 150 days means
// the hard deadline is actually ~120 days, giving 30 days of cushion.

export const TASK_TEMPLATES: TaskTemplate[] = [
  // ── PLANNING (longest poles) ──────────────────────────────────────────────
  {
    id: 'choose-date',
    name: 'Choose and confirm event date',
    description: 'Select the event date and verify it does not conflict with school calendars, district events, or holidays. Get leadership buy-in.',
    category: 'planning',
    daysBeforeEvent: 180,
    cushionDays: 30,
    priority: 'critical',
    appliesToTypes: ['camping'],
  },
  {
    id: 'choose-date-medium',
    name: 'Choose and confirm event date',
    description: 'Select the event date and verify it does not conflict with school calendars, district events, or holidays.',
    category: 'planning',
    daysBeforeEvent: 90,
    cushionDays: 14,
    priority: 'critical',
    appliesToTypes: ['day-activity', 'service-project', 'merit-badge', 'fundraiser'],
  },
  {
    id: 'choose-date-small',
    name: 'Choose and confirm event date',
    description: 'Select the event date and verify it does not conflict with unit calendar.',
    category: 'planning',
    daysBeforeEvent: 42,
    cushionDays: 7,
    priority: 'critical',
    appliesToTypes: ['meeting', 'ceremony', 'other'],
  },
  {
    id: 'committee-approval',
    name: 'Get committee/charter org approval',
    description: 'Present the event plan to the unit committee and obtain formal approval to proceed.',
    category: 'planning',
    daysBeforeEvent: 150,
    cushionDays: 14,
    priority: 'critical',
    appliesToTypes: ['camping', 'fundraiser'],
  },
  {
    id: 'committee-approval-medium',
    name: 'Get committee approval',
    description: 'Obtain committee approval to proceed with the event.',
    category: 'planning',
    daysBeforeEvent: 60,
    cushionDays: 7,
    priority: 'high',
    appliesToTypes: ['day-activity', 'service-project', 'merit-badge'],
  },
  {
    id: 'assign-event-chair',
    name: 'Assign event chair / point of contact',
    description: 'Identify who is responsible for overall event coordination. This person is the single point of contact for all questions.',
    category: 'leadership',
    daysBeforeEvent: 150,
    cushionDays: 14,
    priority: 'critical',
    appliesToTypes: ['camping'],
  },
  {
    id: 'assign-event-chair-medium',
    name: 'Assign event chair / point of contact',
    description: 'Identify who is responsible for overall event coordination.',
    category: 'leadership',
    daysBeforeEvent: 75,
    cushionDays: 7,
    priority: 'high',
    appliesToTypes: ['day-activity', 'service-project', 'merit-badge', 'fundraiser'],
  },

  // ── VENUE ─────────────────────────────────────────────────────────────────
  {
    id: 'reserve-campsite',
    name: 'Reserve campsite / council property',
    description: 'Contact the council service center or camp ranger to reserve your campsite. Popular sites book up 6+ months in advance.',
    category: 'venue',
    daysBeforeEvent: 150,
    cushionDays: 21,
    priority: 'critical',
    appliesToTypes: ['camping'],
    condition: (d) => !!d.venueReservationNeeded,
  },
  {
    id: 'reserve-venue',
    name: 'Reserve event venue',
    description: 'Contact and formally reserve the venue. Get a written confirmation and review cancellation policy.',
    category: 'venue',
    daysBeforeEvent: 90,
    cushionDays: 14,
    priority: 'critical',
    appliesToTypes: ['day-activity', 'service-project', 'merit-badge', 'fundraiser', 'ceremony', 'meeting'],
    condition: (d) => !!d.venueReservationNeeded,
  },
  {
    id: 'apply-permits',
    name: 'Apply for required permits',
    description: 'Submit permit applications for park use, fire, alcohol (if applicable), or other required government permits. Allow extra time for processing.',
    category: 'permissions',
    daysBeforeEvent: 120,
    cushionDays: 21,
    priority: 'critical',
    appliesToTypes: [],
    condition: (d) => !!d.venuePermitNeeded,
  },
  {
    id: 'confirm-venue',
    name: 'Confirm venue reservation and logistics',
    description: 'Re-confirm booking, get final headcount to venue, review rules and restrictions, arrange key pickup or access.',
    category: 'venue',
    daysBeforeEvent: 21,
    cushionDays: 3,
    priority: 'high',
    appliesToTypes: [],
    condition: (d) => !!d.venueReservationNeeded,
  },

  // ── PERMISSIONS & SAFETY ──────────────────────────────────────────────────
  {
    id: 'bsa-tour-plan',
    name: 'Complete BSA tour/activity plan',
    description: 'File the required BSA tour plan or activity consent with your council. Required for most outings.',
    category: 'permissions',
    daysBeforeEvent: 21,
    cushionDays: 3,
    priority: 'critical',
    appliesToTypes: ['camping', 'day-activity', 'service-project', 'merit-badge'],
  },
  {
    id: 'youth-protection',
    name: 'Verify Youth Protection compliance',
    description: 'Confirm all attending adults have current YPT certification. BSA requires two-deep leadership at all times.',
    category: 'safety',
    daysBeforeEvent: 30,
    cushionDays: 7,
    priority: 'critical',
    appliesToTypes: [],
  },
  {
    id: 'first-aid-coverage',
    name: 'Arrange First Aid / CPR coverage',
    description: 'Identify trained first-aid adults attending. Ensure a first aid kit will be on-site.',
    category: 'safety',
    daysBeforeEvent: 30,
    cushionDays: 7,
    priority: 'critical',
    appliesToTypes: ['camping', 'day-activity'],
    condition: (d) => !!d.firstAidCoverage,
  },
  {
    id: 'create-permission-slips',
    name: 'Create and send permission slips',
    description: 'Draft permission slips and distribute to participants. Include event details, emergency contact info, and any medical/allergy notes.',
    category: 'permissions',
    daysBeforeEvent: 28,
    cushionDays: 5,
    priority: 'high',
    appliesToTypes: [],
    condition: (d) => !!d.permissionSlipsRequired,
  },
  {
    id: 'collect-permission-slips',
    name: 'Collect completed permission slips',
    description: 'Chase down any missing permission slips. No slip = no participation.',
    category: 'permissions',
    daysBeforeEvent: 7,
    cushionDays: 2,
    priority: 'high',
    appliesToTypes: [],
    condition: (d) => !!d.permissionSlipsRequired,
  },
  {
    id: 'medical-forms',
    name: 'Collect BSA Annual Health & Medical Records',
    description: 'Collect Parts A & B for day events, Parts A, B & C for overnight events longer than 72 hours.',
    category: 'safety',
    daysBeforeEvent: 14,
    cushionDays: 3,
    priority: 'critical',
    appliesToTypes: ['camping'],
    condition: (d) => !!d.medicalFormsRequired,
  },

  // ── COMMUNICATIONS ────────────────────────────────────────────────────────
  {
    id: 'save-the-date',
    name: 'Send save-the-date to unit',
    description: 'Announce the event date to all unit members so they can block their calendars. Include basic info and who to contact.',
    category: 'communications',
    daysBeforeEvent: 75,
    cushionDays: 7,
    priority: 'high',
    appliesToTypes: ['camping', 'fundraiser', 'ceremony'],
  },
  {
    id: 'save-the-date-medium',
    name: 'Send save-the-date to unit',
    description: 'Announce the event date to all unit members.',
    category: 'communications',
    daysBeforeEvent: 42,
    cushionDays: 5,
    priority: 'high',
    appliesToTypes: ['day-activity', 'service-project', 'merit-badge'],
  },
  {
    id: 'open-registration',
    name: 'Open registration / sign-ups',
    description: 'Launch volunteer signup page and participant registration. Share the link broadly.',
    category: 'communications',
    daysBeforeEvent: 56,
    cushionDays: 7,
    priority: 'high',
    appliesToTypes: ['camping', 'day-activity', 'fundraiser'],
    condition: (d) => !!d.registrationRequired,
  },
  {
    id: 'council-calendar',
    name: 'Post event to council/district calendar',
    description: 'Submit event to the council or district calendar so other units can see it and avoid conflicts.',
    category: 'communications',
    daysBeforeEvent: 60,
    cushionDays: 7,
    priority: 'normal',
    appliesToTypes: [],
    condition: (d) => !!d.councilCalendarPost,
  },
  {
    id: 'create-flyer',
    name: 'Create and distribute event flyer',
    description: 'Design a flyer with event details, date, location, cost, and how to register. Distribute via email, social media, and at meetings.',
    category: 'communications',
    daysBeforeEvent: 49,
    cushionDays: 7,
    priority: 'normal',
    appliesToTypes: [],
    condition: (d) => !!d.flyerNeeded,
  },
  {
    id: 'send-detail-packet',
    name: 'Send detailed info packet to participants',
    description: 'Send final event details: packing list, schedule, directions, emergency contacts, what to expect.',
    category: 'communications',
    daysBeforeEvent: 14,
    cushionDays: 2,
    priority: 'high',
    appliesToTypes: ['camping', 'day-activity'],
  },
  {
    id: 'registration-deadline',
    name: 'Registration deadline / confirm final headcount',
    description: 'Close registration and compile final participant list. Share headcount with venue, food team, and activity leaders.',
    category: 'communications',
    daysBeforeEvent: 14,
    cushionDays: 2,
    priority: 'high',
    appliesToTypes: [],
    condition: (d) => !!d.registrationRequired,
  },
  {
    id: 'final-reminder',
    name: 'Send final reminder to all attendees',
    description: 'Last-minute reminder with key details, meeting time/place, and what to bring.',
    category: 'communications',
    daysBeforeEvent: 3,
    cushionDays: 0,
    priority: 'normal',
    appliesToTypes: [],
  },

  // ── FOOD & CATERING ───────────────────────────────────────────────────────
  {
    id: 'plan-menu',
    name: 'Plan menu and assign cooking duties',
    description: 'Finalize meal plan for each meal being served. Account for dietary restrictions. Assign patrol/group cooking duties.',
    category: 'food',
    daysBeforeEvent: 28,
    cushionDays: 5,
    priority: 'high',
    appliesToTypes: [],
    condition: (d) => !!d.mealsServed,
  },
  {
    id: 'collect-dietary-info',
    name: 'Collect dietary restrictions from participants',
    description: 'Survey all participants for food allergies, dietary restrictions, and preferences. Share with food team.',
    category: 'food',
    daysBeforeEvent: 21,
    cushionDays: 3,
    priority: 'high',
    appliesToTypes: [],
    condition: (d) => !!d.dietaryConsiderations,
  },
  {
    id: 'purchase-food',
    name: 'Purchase food and supplies',
    description: 'Buy all non-perishable food items. Coordinate perishable purchases closer to the event.',
    category: 'food',
    daysBeforeEvent: 7,
    cushionDays: 2,
    priority: 'high',
    appliesToTypes: [],
    condition: (d) => !!d.mealsServed,
  },
  {
    id: 'perishable-food',
    name: 'Purchase perishable food items',
    description: 'Buy fresh produce, meat, dairy, and other perishables. Arrange proper cold storage/transport.',
    category: 'food',
    daysBeforeEvent: 2,
    cushionDays: 0,
    priority: 'high',
    appliesToTypes: [],
    condition: (d) => !!d.mealsServed && d.cookingMethod !== 'each-own',
  },
  {
    id: 'cooking-equipment',
    name: 'Inventory and prep cooking equipment',
    description: 'Verify all cooking equipment is available, clean, and in working order. Assign transport responsibilities.',
    category: 'food',
    daysBeforeEvent: 7,
    cushionDays: 2,
    priority: 'normal',
    appliesToTypes: [],
    condition: (d) => !!d.campCookingEquipment,
  },

  // ── LEADERSHIP & VOLUNTEERS ───────────────────────────────────────────────
  {
    id: 'recruit-volunteers',
    name: 'Recruit and confirm volunteer leaders',
    description: 'Identify adults needed for each role. Make direct personal asks — general announcements rarely work. Confirm availability in writing.',
    category: 'leadership',
    daysBeforeEvent: 60,
    cushionDays: 7,
    priority: 'high',
    appliesToTypes: ['camping', 'day-activity', 'fundraiser'],
  },
  {
    id: 'assign-volunteer-roles',
    name: 'Finalize volunteer role assignments',
    description: 'Lock in all volunteer assignments. Send each volunteer their specific duties, schedule, and contact info.',
    category: 'leadership',
    daysBeforeEvent: 14,
    cushionDays: 2,
    priority: 'high',
    appliesToTypes: [],
  },

  // ── ACTIVITIES ────────────────────────────────────────────────────────────
  {
    id: 'plan-program',
    name: 'Develop detailed program / schedule',
    description: 'Create a minute-by-minute (or hour-by-hour) schedule. Include buffer time between activities. Assign activity leaders.',
    category: 'activities',
    daysBeforeEvent: 28,
    cushionDays: 5,
    priority: 'high',
    appliesToTypes: [],
  },
  {
    id: 'merit-badge-prep',
    name: 'Prep merit badge materials and confirm counselors',
    description: 'Confirm registered merit badge counselors are attending. Print worksheets, gather supplies. Verify prerequisites for participants.',
    category: 'activities',
    daysBeforeEvent: 21,
    cushionDays: 3,
    priority: 'high',
    appliesToTypes: [],
    condition: (d) => !!d.meritBadgeWork,
  },
  {
    id: 'activity-supplies',
    name: 'Purchase / gather activity supplies and materials',
    description: 'Compile materials list for all activities. Purchase or borrow what is needed. Pack and label supplies by activity.',
    category: 'activities',
    daysBeforeEvent: 7,
    cushionDays: 2,
    priority: 'normal',
    appliesToTypes: [],
  },

  // ── BUDGET ────────────────────────────────────────────────────────────────
  {
    id: 'budget-approval',
    name: 'Submit event budget for committee approval',
    description: 'Prepare itemized budget (venue, food, supplies, awards, etc.) and submit for committee approval before spending.',
    category: 'budget',
    daysBeforeEvent: 90,
    cushionDays: 14,
    priority: 'high',
    appliesToTypes: [],
    condition: (d) => !!d.budgetApprovalNeeded,
  },
  {
    id: 'collect-fees',
    name: 'Collect participant fees',
    description: 'Track fee collection. Follow up with families who have not paid. No pay = no play (enforce consistently).',
    category: 'budget',
    daysBeforeEvent: 14,
    cushionDays: 2,
    priority: 'high',
    appliesToTypes: [],
    condition: (d) => !!d.participantFee,
  },

  // ── SETUP ─────────────────────────────────────────────────────────────────
  {
    id: 'equipment-inventory',
    name: 'Inventory and reserve equipment',
    description: 'Check all needed equipment is available. Reserve troop trailer, canopies, tables, or other shared gear. Arrange transport.',
    category: 'setup',
    daysBeforeEvent: 14,
    cushionDays: 3,
    priority: 'high',
    appliesToTypes: [],
  },
  {
    id: 'setup-crew-briefing',
    name: 'Brief setup crew on assignments',
    description: 'Meet with setup crew to review layout, assignments, and timeline. Walk through the plan so everyone knows their role.',
    category: 'setup',
    daysBeforeEvent: 3,
    cushionDays: 0,
    priority: 'normal',
    appliesToTypes: [],
  },
  {
    id: 'day-before-setup',
    name: 'Day-before setup (if available)',
    description: 'If venue access allows, do heavy setup the day before: tables, tents, decorations, stage/AV.',
    category: 'setup',
    daysBeforeEvent: 1,
    cushionDays: 0,
    priority: 'normal',
    appliesToTypes: ['camping', 'fundraiser', 'ceremony'],
  },

  // ── DAY-OF ────────────────────────────────────────────────────────────────
  {
    id: 'day-of-setup',
    name: 'Day-of setup',
    description: 'Arrive early (setup hours before guests). Set up registration table, signage, first aid station, and any remaining items.',
    category: 'setup',
    daysBeforeEvent: 0,
    cushionDays: 0,
    priority: 'high',
    appliesToTypes: [],
  },
  {
    id: 'registration-table',
    name: 'Set up and staff registration / check-in table',
    description: 'Have printed participant list, name tags (if needed), and volunteer assignments ready. Greet and check in arrivals.',
    category: 'setup',
    daysBeforeEvent: 0,
    cushionDays: 0,
    priority: 'normal',
    appliesToTypes: ['camping', 'day-activity', 'fundraiser', 'ceremony'],
  },

  // ── TEARDOWN ──────────────────────────────────────────────────────────────
  {
    id: 'teardown-crew-brief',
    name: 'Brief teardown crew',
    description: 'Before the event ends, huddle with teardown crew. Review what needs to be taken down, cleaned, and returned.',
    category: 'teardown',
    daysBeforeEvent: 0,
    cushionDays: 0,
    priority: 'normal',
    appliesToTypes: [],
  },
  {
    id: 'leave-no-trace',
    name: 'Site cleanup and Leave No Trace inspection',
    description: 'Conduct thorough site cleanup. Assign scouts to police the area. Leave the site better than you found it. Do a final walk-through.',
    category: 'teardown',
    daysBeforeEvent: 0,
    cushionDays: 0,
    priority: 'high',
    appliesToTypes: ['camping', 'day-activity', 'service-project'],
  },
  {
    id: 'return-equipment',
    name: 'Return borrowed / rented equipment',
    description: 'Return all borrowed or rented items on time. Document condition of returned items. Submit receipts for reimbursement.',
    category: 'teardown',
    daysBeforeEvent: -2, // 2 days AFTER event
    cushionDays: 0,
    priority: 'normal',
    appliesToTypes: [],
  },

  // ── FOLLOW-UP ─────────────────────────────────────────────────────────────
  {
    id: 'thank-you-notes',
    name: 'Send thank-you notes to volunteers',
    description: 'Personal thank-you to every volunteer within a week. Recognize outstanding contributions at the next unit meeting.',
    category: 'followup',
    daysBeforeEvent: -7,
    cushionDays: 0,
    priority: 'normal',
    appliesToTypes: [],
  },
  {
    id: 'financial-reconciliation',
    name: 'Submit financial reconciliation to treasurer',
    description: 'Compile all receipts, income, and expenses. Submit to unit treasurer within 2 weeks.',
    category: 'followup',
    daysBeforeEvent: -14,
    cushionDays: 0,
    priority: 'normal',
    appliesToTypes: [],
    condition: (d) => !!d.hasBudget,
  },
  {
    id: 'after-action-report',
    name: 'Complete after-action / lessons learned report',
    description: 'Document what went well, what to improve, attendance numbers, and recommendations for next time. File with unit records.',
    category: 'followup',
    daysBeforeEvent: -14,
    cushionDays: 0,
    priority: 'normal',
    appliesToTypes: [],
  },
]

// ─── TASK GENERATION ──────────────────────────────────────────────────────────

export interface GeneratedTask {
  templateId: string
  name: string
  description: string
  category: TaskCategory
  dueDate: Date
  priority: TaskPriority
  sortOrder: number
}

/**
 * Given event date and wizard answers, generate the full task list
 * sorted by due date (longest poles / earliest deadlines first).
 */
export function generateTasks(
  eventDate: Date,
  wizardData: Partial<WizardData>,
  eventType: EventType
): GeneratedTask[] {
  const tasks: GeneratedTask[] = []
  const now = new Date()

  for (const template of TASK_TEMPLATES) {
    // Check event type filter
    if (template.appliesToTypes.length > 0 && !template.appliesToTypes.includes(eventType)) {
      continue
    }

    // Check condition
    if (template.condition && !template.condition(wizardData)) {
      continue
    }

    // Calculate due date
    // daysBeforeEvent > 0 means before the event
    // daysBeforeEvent < 0 means after the event (follow-up tasks)
    let dueDate: Date
    if (template.daysBeforeEvent >= 0) {
      dueDate = subDays(eventDate, template.daysBeforeEvent)
    } else {
      dueDate = addDays(eventDate, Math.abs(template.daysBeforeEvent))
    }

    tasks.push({
      templateId: template.id,
      name: template.name,
      description: template.description,
      category: template.category,
      dueDate,
      priority: template.priority,
      sortOrder: 0, // will be set below
    })
  }

  // Sort by due date ascending (earliest deadlines = longest poles = at top)
  tasks.sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime())

  // Assign sort order
  tasks.forEach((t, i) => {
    t.sortOrder = i
  })

  return tasks
}

export const CATEGORY_LABELS: Record<TaskCategory, string> = {
  planning: 'Planning',
  venue: 'Venue & Location',
  food: 'Food & Catering',
  logistics: 'Logistics',
  communications: 'Communications',
  safety: 'Safety',
  permissions: 'Permits & Permissions',
  leadership: 'Leadership & Volunteers',
  activities: 'Activities & Program',
  budget: 'Budget',
  setup: 'Setup',
  teardown: 'Teardown & Cleanup',
  followup: 'Follow-Up',
}

export const CATEGORY_COLORS: Record<TaskCategory, string> = {
  planning: 'bg-purple-100 text-purple-800',
  venue: 'bg-blue-100 text-blue-800',
  food: 'bg-orange-100 text-orange-800',
  logistics: 'bg-gray-100 text-gray-800',
  communications: 'bg-cyan-100 text-cyan-800',
  safety: 'bg-red-100 text-red-800',
  permissions: 'bg-yellow-100 text-yellow-800',
  leadership: 'bg-green-100 text-green-800',
  activities: 'bg-emerald-100 text-emerald-800',
  budget: 'bg-lime-100 text-lime-800',
  setup: 'bg-indigo-100 text-indigo-800',
  teardown: 'bg-slate-100 text-slate-800',
  followup: 'bg-pink-100 text-pink-800',
}

export const PRIORITY_COLORS: Record<string, string> = {
  critical: 'bg-red-500',
  high: 'bg-orange-400',
  normal: 'bg-blue-400',
  low: 'bg-gray-300',
}

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  camping: 'Camping Trip',
  'day-activity': 'Day Activity / Hike',
  'service-project': 'Service Project',
  meeting: 'Meeting / Training',
  fundraiser: 'Fundraiser',
  ceremony: 'Ceremony / Court of Honor',
  'merit-badge': 'Merit Badge Workshop',
  other: 'Other Event',
}
