import { Resend } from 'resend'

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null

export interface EmailPayload {
  to: string
  subject: string
  html: string
}

export async function sendEmail({ to, subject, html }: EmailPayload) {
  if (!resend) {
    console.log(`[EMAIL - no API key] To: ${to}\nSubject: ${subject}\n${html}`)
    return { success: true, simulated: true }
  }

  const from = process.env.EMAIL_FROM || 'Scout Planner <noreply@resend.dev>'

  const { data, error } = await resend.emails.send({ from, to, subject, html })
  if (error) {
    console.error('Email send error:', error)
    return { success: false, error }
  }
  return { success: true, id: data?.id }
}

export function taskReminderEmail(opts: {
  volunteerName: string
  taskName: string
  eventName: string
  eventDate: string
  dueDate: string
  daysUntilDue: number
  plannerName: string
  plannerEmail: string
}) {
  const urgency = opts.daysUntilDue <= 1 ? '🚨 URGENT: ' : opts.daysUntilDue <= 3 ? '⚠️ ' : ''

  return {
    subject: `${urgency}Reminder: "${opts.taskName}" is due ${opts.daysUntilDue === 0 ? 'TODAY' : `in ${opts.daysUntilDue} day${opts.daysUntilDue === 1 ? '' : 's'}`}`,
    html: `
<div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
  <div style="background: #1a4d2e; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
    <h1 style="margin: 0; font-size: 20px;">⚜️ Scout Event Planner</h1>
  </div>
  <div style="padding: 24px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px;">
    <p>Hi ${opts.volunteerName},</p>
    <p>This is a reminder that a task assigned to you for <strong>${opts.eventName}</strong> is coming up soon.</p>
    <div style="background: #f9fafb; border-left: 4px solid #1a4d2e; padding: 16px; margin: 16px 0; border-radius: 4px;">
      <p style="margin: 0 0 8px; font-size: 18px; font-weight: bold;">${opts.taskName}</p>
      <p style="margin: 0; color: #6b7280;">Due: <strong>${opts.dueDate}</strong></p>
      <p style="margin: 4px 0 0; color: #6b7280;">Event date: ${opts.eventDate}</p>
    </div>
    <p>If you have questions, contact the event organizer: <a href="mailto:${opts.plannerEmail}">${opts.plannerName}</a></p>
    <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;">
    <p style="color: #9ca3af; font-size: 12px;">Sent by Scout Event Planner. To stop receiving reminders for this task, contact ${opts.plannerEmail}.</p>
  </div>
</div>`,
  }
}

export function assignmentEmail(opts: {
  volunteerName: string
  taskName: string
  taskDescription: string
  eventName: string
  eventDate: string
  dueDate: string
  plannerName: string
  plannerEmail: string
}) {
  return {
    subject: `You've been assigned: "${opts.taskName}" for ${opts.eventName}`,
    html: `
<div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
  <div style="background: #1a4d2e; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
    <h1 style="margin: 0; font-size: 20px;">⚜️ Scout Event Planner</h1>
  </div>
  <div style="padding: 24px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px;">
    <p>Hi ${opts.volunteerName},</p>
    <p><strong>${opts.plannerName}</strong> has assigned you a task for the upcoming event <strong>${opts.eventName}</strong>.</p>
    <div style="background: #f9fafb; border-left: 4px solid #1a4d2e; padding: 16px; margin: 16px 0; border-radius: 4px;">
      <p style="margin: 0 0 8px; font-size: 18px; font-weight: bold;">${opts.taskName}</p>
      <p style="margin: 0 0 8px; color: #374151;">${opts.taskDescription}</p>
      <p style="margin: 0; color: #6b7280;">Due: <strong>${opts.dueDate}</strong></p>
      <p style="margin: 4px 0 0; color: #6b7280;">Event date: ${opts.eventDate}</p>
    </div>
    <p>You'll receive automatic reminders as the due date approaches. Questions? Contact <a href="mailto:${opts.plannerEmail}">${opts.plannerName}</a>.</p>
  </div>
</div>`,
  }
}

export function signupConfirmationEmail(opts: {
  volunteerName: string
  roleName: string
  roleDescription: string
  eventName: string
  eventDate: string
  location: string
  plannerName: string
  plannerEmail: string
}) {
  return {
    subject: `You're signed up: ${opts.roleName} for ${opts.eventName}`,
    html: `
<div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
  <div style="background: #1a4d2e; color: white; padding: 20px; border-radius: 8px 8px 0 0;">
    <h1 style="margin: 0; font-size: 20px;">⚜️ Scout Event Planner</h1>
  </div>
  <div style="padding: 24px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px;">
    <p>Hi ${opts.volunteerName},</p>
    <p>You've successfully signed up as a volunteer for <strong>${opts.eventName}</strong>.</p>
    <div style="background: #f0fdf4; border-left: 4px solid #16a34a; padding: 16px; margin: 16px 0; border-radius: 4px;">
      <p style="margin: 0 0 4px; font-weight: bold;">Your role: ${opts.roleName}</p>
      <p style="margin: 0 0 8px; color: #374151;">${opts.roleDescription}</p>
      <p style="margin: 0; color: #6b7280;">📅 ${opts.eventDate}</p>
      <p style="margin: 4px 0 0; color: #6b7280;">📍 ${opts.location}</p>
    </div>
    <p>The event organizer (${opts.plannerName}) will be in touch with more details. Questions? Email <a href="mailto:${opts.plannerEmail}">${opts.plannerEmail}</a>.</p>
  </div>
</div>`,
  }
}
