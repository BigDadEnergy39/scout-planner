import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core'

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  passwordHash: text('password_hash').notNull(),
  createdAt: integer('created_at').notNull(),
})

export const events = sqliteTable('events', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id),
  name: text('name').notNull(),
  type: text('type').notNull(),
  eventDate: integer('event_date').notNull(),
  endDate: integer('end_date'),
  location: text('location'),
  venueAddress: text('venue_address'),
  description: text('description'),
  expectedAttendees: integer('expected_attendees'),
  status: text('status').notNull().default('planning'),
  wizardData: text('wizard_data'),
  publicToken: text('public_token').notNull().unique(),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
})

export const eventTasks = sqliteTable('event_tasks', {
  id: text('id').primaryKey(),
  eventId: text('event_id')
    .notNull()
    .references(() => events.id, { onDelete: 'cascade' }),
  templateId: text('template_id'),
  category: text('category').notNull(),
  name: text('name').notNull(),
  description: text('description'),
  dueDate: integer('due_date').notNull(),
  status: text('status').notNull().default('pending'),
  priority: text('priority').notNull().default('normal'),
  notes: text('notes'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: integer('created_at').notNull(),
})

export const assignments = sqliteTable('assignments', {
  id: text('id').primaryKey(),
  taskId: text('task_id')
    .notNull()
    .references(() => eventTasks.id, { onDelete: 'cascade' }),
  volunteerName: text('volunteer_name').notNull(),
  volunteerEmail: text('volunteer_email'),
  volunteerPhone: text('volunteer_phone'),
  notifyEmail: integer('notify_email').notNull().default(1),
  notifyDaysBefore: text('notify_days_before').notNull().default('[7,3,1]'),
  createdAt: integer('created_at').notNull(),
})

export const signupSlots = sqliteTable('signup_slots', {
  id: text('id').primaryKey(),
  eventId: text('event_id')
    .notNull()
    .references(() => events.id, { onDelete: 'cascade' }),
  roleName: text('role_name').notNull(),
  description: text('description'),
  maxVolunteers: integer('max_volunteers').notNull().default(1),
  requirements: text('requirements'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: integer('created_at').notNull(),
})

export const signupRegistrations = sqliteTable('signup_registrations', {
  id: text('id').primaryKey(),
  slotId: text('slot_id')
    .notNull()
    .references(() => signupSlots.id, { onDelete: 'cascade' }),
  volunteerName: text('volunteer_name').notNull(),
  volunteerEmail: text('volunteer_email'),
  volunteerPhone: text('volunteer_phone'),
  notes: text('notes'),
  confirmedAt: integer('confirmed_at'),
  createdAt: integer('created_at').notNull(),
})

export const notificationQueue = sqliteTable('notification_queue', {
  id: text('id').primaryKey(),
  type: text('type').notNull(),
  recipientEmail: text('recipient_email'),
  subject: text('subject').notNull(),
  body: text('body').notNull(),
  scheduledFor: integer('scheduled_for').notNull(),
  sentAt: integer('sent_at'),
  status: text('status').notNull().default('pending'),
  relatedTaskId: text('related_task_id'),
  createdAt: integer('created_at').notNull(),
})
