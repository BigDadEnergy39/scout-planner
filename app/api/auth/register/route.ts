import { NextRequest, NextResponse } from 'next/server'
import { createUser, getSession } from '@/lib/auth'
import { runMigrations } from '@/lib/db/migrate'

export async function POST(req: NextRequest) {
  await runMigrations()

  const { email, password, name } = await req.json()

  if (!email || !password) {
    return NextResponse.json({ error: 'Email and password are required' }, { status: 400 })
  }
  if (password.length < 8) {
    return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 })
  }

  try {
    const user = await createUser(email, name || 'Scout Leader', password)

    const session = await getSession()
    session.userId = user.id
    session.email = user.email
    session.name = user.name
    await session.save()

    return NextResponse.json({ success: true })
  } catch (err: any) {
    // createUser throws if email is already taken
    if (err.message === 'Email already registered') {
      return NextResponse.json({ error: 'An account with that email already exists.' }, { status: 409 })
    }
    console.error(err)
    return NextResponse.json({ error: 'Registration failed. Please try again.' }, { status: 500 })
  }
}
