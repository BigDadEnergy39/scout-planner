import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { runMigrations } from '@/lib/db/migrate'

export async function GET() {
  await runMigrations()

  const session = await getSession()
  if (!session.userId) return NextResponse.json({ authenticated: false }, { status: 401 })

  return NextResponse.json({
    authenticated: true,
    userId: session.userId,
    email: session.email,
    name: session.name,
  })
}
