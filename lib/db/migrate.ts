import { sql } from 'drizzle-orm'
import { db } from './index'

let migrated = false

export async function runMigrations() {
  if (migrated) return
  migrated = true

  await db.run(sql`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at INTEGER NOT NULL
    )
  `)

  await db.run(sql`
    CREATE TABLE IF NOT EXISTS events (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id),
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      event_date INTEGER NOT NULL,
      end_date INTEGER,
      location TEXT,
      venue_address TEXT,
      description TEXT,
      expected_attendees INTEGER,
      status TEXT NOT NULL DEFAULT 'planning',
      wizard_data TEXT,
      public_token TEXT NOT NULL UNIQUE,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    )
  `)

  await db.run(sql`
    CREATE TABLE IF NOT EXISTS event_tasks (
      id TEXT PRIMARY KEY,
      event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      template_id TEXT,
      category TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      due_date INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      priority TEXT NOT NULL DEFAULT 'normal',
      notes TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    )
  `)

  await db.run(sql`
    CREATE TABLE IF NOT EXISTS assignments (
      id TEXT PRIMARY KEY,
      task_id TEXT NOT NULL REFERENCES event_tasks(id) ON DELETE CASCADE,
      volunteer_name TEXT NOT NULL,
      volunteer_email TEXT,
      volunteer_phone TEXT,
      notify_email INTEGER NOT NULL DEFAULT 1,
      notify_days_before TEXT NOT NULL DEFAULT '[7,3,1]',
      created_at INTEGER NOT NULL
    )
  `)

  await db.run(sql`
    CREATE TABLE IF NOT EXISTS signup_slots (
      id TEXT PRIMARY KEY,
      event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      role_name TEXT NOT NULL,
      description TEXT,
      max_volunteers INTEGER NOT NULL DEFAULT 1,
      requirements TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    )
  `)

  await db.run(sql`
    CREATE TABLE IF NOT EXISTS signup_registrations (
      id TEXT PRIMARY KEY,
      slot_id TEXT NOT NULL REFERENCES signup_slots(id) ON DELETE CASCADE,
      volunteer_name TEXT NOT NULL,
      volunteer_email TEXT,
      volunteer_phone TEXT,
      notes TEXT,
      confirmed_at INTEGER,
      created_at INTEGER NOT NULL
    )
  `)

  await db.run(sql`
    CREATE TABLE IF NOT EXISTS notification_queue (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      recipient_email TEXT,
      subject TEXT NOT NULL,
      body TEXT NOT NULL,
      scheduled_for INTEGER NOT NULL,
      sent_at INTEGER,
      status TEXT NOT NULL DEFAULT 'pending',
      related_task_id TEXT,
      created_at INTEGER NOT NULL
    )
  `)
}
