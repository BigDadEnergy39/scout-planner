import { NextRequest, NextResponse } from 'next/server'
import { loginUser, getSession } from '@/lib/auth'
import { runMigrations } from '@/lib/db/migrate'

export async function POST(req: NextRequest) {
  await runMigrations()

  const { email, password } = await req.json()

  if (!email || !password) {
    return NextResponse.json({ error: 'Email and password are required' }, { status: 400 })
  }

  const user = await loginUser(email, password)
  if (!user) {
    return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
  }

  const session = await getSession()
  session.userId = user.id
  session.email = user.email
  session.name = user.name
  await session.save()

  return NextResponse.json({ success: true })
}
