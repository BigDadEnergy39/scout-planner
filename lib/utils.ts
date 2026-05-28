import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, formatDistanceToNow, isPast, differenceInDays } from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(timestamp: number) {
  return format(new Date(timestamp), 'MMM d, yyyy')
}

export function formatDateShort(timestamp: number) {
  return format(new Date(timestamp), 'M/d/yy')
}

export function formatDateTime(timestamp: number) {
  return format(new Date(timestamp), 'MMM d, yyyy h:mm a')
}

export function getDaysUntil(timestamp: number): number {
  return differenceInDays(new Date(timestamp), new Date())
}

export function getTaskUrgency(dueDate: number): 'overdue' | 'urgent' | 'soon' | 'ok' | 'future' {
  const days = getDaysUntil(dueDate)
  if (days < 0) return 'overdue'
  if (days <= 3) return 'urgent'
  if (days <= 14) return 'soon'
  if (days <= 30) return 'ok'
  return 'future'
}

export const URGENCY_STYLES = {
  overdue: 'border-red-500 bg-red-50',
  urgent: 'border-orange-400 bg-orange-50',
  soon: 'border-yellow-400 bg-yellow-50',
  ok: 'border-blue-300 bg-blue-50',
  future: 'border-gray-200 bg-white',
}

export const URGENCY_BADGE = {
  overdue: 'bg-red-100 text-red-800',
  urgent: 'bg-orange-100 text-orange-800',
  soon: 'bg-yellow-100 text-yellow-800',
  ok: 'bg-blue-100 text-blue-800',
  future: 'bg-gray-100 text-gray-600',
}

export function daysUntilLabel(dueDate: number): string {
  const days = getDaysUntil(dueDate)
  if (days < 0) return `${Math.abs(days)}d overdue`
  if (days === 0) return 'Due today'
  if (days === 1) return 'Due tomorrow'
  return `${days}d until due`
}
