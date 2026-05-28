import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { runMigrations } from '@/lib/db/migrate'
import Link from 'next/link'

export default async function LandingPage() {
  await runMigrations()

  // If already logged in, go straight to the dashboard
  const session = await getSession()
  if (session.userId) redirect('/dashboard')

  return (
    <div className="min-h-screen bg-scout-green flex flex-col">
      {/* Nav */}
      <nav className="px-6 py-4 flex items-center justify-between max-w-5xl mx-auto w-full">
        <div className="flex items-center gap-2 text-white">
          <span className="text-2xl">⚜️</span>
          <span className="font-bold text-lg">Scout Event Planner</span>
        </div>
        <div className="flex gap-3">
          <Link
            href="/login"
            className="px-4 py-2 text-sm font-medium text-white border border-white/30 rounded-lg hover:bg-white/10 transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="px-4 py-2 text-sm font-medium bg-white text-scout-green rounded-lg hover:bg-scout-tan transition-colors"
          >
            Create Account
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center text-white">
        <div className="text-7xl mb-6">⚜️</div>
        <h1 className="text-4xl md:text-5xl font-bold mb-4 max-w-2xl leading-tight">
          Plan Scouting Events with Confidence
        </h1>
        <p className="text-xl text-white/80 mb-10 max-w-xl">
          A step-by-step wizard builds your complete event plan — with every task automatically backdated from your event date, so nothing falls through the cracks.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Link
            href="/register"
            className="px-8 py-3.5 bg-white text-scout-green rounded-xl font-semibold text-lg hover:bg-scout-tan transition-colors"
          >
            Start Planning for Free
          </Link>
          <Link
            href="/login"
            className="px-8 py-3.5 border border-white/40 text-white rounded-xl font-semibold text-lg hover:bg-white/10 transition-colors"
          >
            Sign In
          </Link>
        </div>
      </main>

      {/* Feature highlights */}
      <section className="bg-white/5 border-t border-white/10 py-12 px-6">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: '📋',
              title: '12-Step Planning Wizard',
              desc: 'Walk through every aspect of your event — venue, food, safety, volunteers, budget — and get a complete task plan at the end.',
            },
            {
              icon: '📅',
              title: '"Longest Pole" Scheduling',
              desc: 'Every task is backdated from your event date with built-in cushion. The most time-sensitive tasks rise to the top automatically.',
            },
            {
              icon: '🤝',
              title: 'Volunteer Signups',
              desc: 'Share a public link for volunteer roles. No account required — helpers enter their name and email, and get a confirmation.',
            },
          ].map(({ icon, title, desc }) => (
            <div key={title} className="text-white/90">
              <div className="text-3xl mb-3">{icon}</div>
              <h3 className="font-semibold text-lg mb-1">{title}</h3>
              <p className="text-white/65 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="py-4 text-center text-white/40 text-xs">
        Built for Scouting leaders, by Scouting leaders.
      </footer>
    </div>
  )
}
