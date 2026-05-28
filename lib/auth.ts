import { getIronSession } from 'iron-session'
import { cookies } from 'next/headers'
import { db } from './db'
import { users } from './db/schema'
import { eq } from 'drizzle-orm'
import bcrypt from 'bcryptjs'

export interface SessionData {
  userId: string
  email: string
  name: string
}

const SESSION_OPTIONS = {
  password: process.env.SESSION_SECRET ?? 'change-me-to-a-long-random-string-at-least-32-chars',
  cookieName: 'scout-planner-session',
  cookieOptions: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: 'lax' as const,
    maxAge: 60 * 60 * 24 * 30, // 30 days
  },
}

export async function getSession() {
  const cookieStore = await cookies()
  return getIronSession<SessionData>(cookieStore, SESSION_OPTIONS)
}

export async function requireAuth(): Promise<SessionData> {
  const session = await getSession()
  if (!session.userId) throw new Error('Unauthorized')
  return { userId: session.userId, email: session.email, name: session.name }
}

export async function loginUser(email: string, password: string) {
  const [user] = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1)
  if (!user) return null
  const valid = await bcrypt.compare(password, user.passwordHash)
  if (!valid) return null
  return user
}

export async function createUser(email: string, name: string, password: string) {
  const [existing] = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1)
  if (existing) throw new Error('Email already registered')

  const { v4: uuidv4 } = await import('uuid')
  const passwordHash = await bcrypt.hash(password, 12)
  const now = Date.now()

  const user = {
    id: uuidv4(),
    email: email.toLowerCase(),
    name,
    passwordHash,
    createdAt: now,
  }

  await db.insert(users).values(user)
  return user
}

export async function getUserCount() {
  const result = await db.select().from(users)
  return result.length
}
