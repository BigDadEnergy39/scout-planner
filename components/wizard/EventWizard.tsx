'use client'
import { useRouter } from 'next/navigation'
import { WizardProvider, useWizard } from './WizardContext'
import { WizardShell } from './WizardShell'
import { Step1Basics } from './steps/Step1Basics'
import { Step2Venue } from './steps/Step2Venue'
import { Step3Attendance } from './steps/Step3Attendance'
import { Step4Food } from './steps/Step4Food'
import { Step5Activities } from './steps/Step5Activities'
import { Step6Setup } from './steps/Step6Setup'
import { Step7Safety } from './steps/Step7Safety'
import { Step8Teardown } from './steps/Step8Teardown'
import { Step9Communications } from './steps/Step9Communications'
import { Step10Budget } from './steps/Step10Budget'
import { Step11Volunteers } from './steps/Step11Volunteers'
import { Step12Review } from './steps/Step12Review'

function WizardContent() {
  const { step, data } = useWizard()
  const router = useRouter()

  async function handleSubmit() {
    const response = await fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      const err = await response.json()
      alert(err.error || 'Failed to create event. Please try again.')
      return
    }

    const { eventId } = await response.json()
    router.push(`/events/${eventId}`)
  }

  return (
    <WizardShell>
      {step === 1 && <Step1Basics />}
      {step === 2 && <Step2Venue />}
      {step === 3 && <Step3Attendance />}
      {step === 4 && <Step4Food />}
      {step === 5 && <Step5Activities />}
      {step === 6 && <Step6Setup />}
      {step === 7 && <Step7Safety />}
      {step === 8 && <Step8Teardown />}
      {step === 9 && <Step9Communications />}
      {step === 10 && <Step10Budget />}
      {step === 11 && <Step11Volunteers />}
      {step === 12 && <Step12Review onSubmit={handleSubmit} />}
    </WizardShell>
  )
}

export function EventWizard() {
  return (
    <WizardProvider>
      <WizardContent />
    </WizardProvider>
  )
}
