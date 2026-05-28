import { redirect } from 'next/navigation'
import { getSession } from '@/lib/auth'
import { EventWizard } from '@/components/wizard/EventWizard'

export default async function NewEventPage() {
  const session = await getSession()
  if (!session.userId) redirect('/login')

  return <EventWizard />
}
