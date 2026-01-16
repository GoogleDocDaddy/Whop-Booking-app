import { format, parseISO, isToday, isTomorrow, addDays, startOfDay } from 'date-fns'
import { toZonedTime } from 'date-fns-tz'
import { AvailableHours } from './types'

/**
 * Format price in cents to display string
 */
export function formatPrice(cents: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(cents / 100)
}

/**
 * Format date for display
 */
export function formatDate(date: Date | string, timezone: string): string {
  const d = typeof date === 'string' ? parseISO(date) : date
  const zonedDate = toZonedTime(d, timezone)
  
  if (isToday(zonedDate)) return 'Today'
  if (isTomorrow(zonedDate)) return 'Tomorrow'
  
  return format(zonedDate, 'EEEE, MMMM d')
}

/**
 * Format time for display
 */
export function formatTime(date: Date | string, timezone: string): string {
  const d = typeof date === 'string' ? parseISO(date) : date
  const zonedDate = toZonedTime(d, timezone)
  return format(zonedDate, 'h:mm a')
}

/**
 * Format time range for display
 */
export function formatTimeRange(
  start: Date | string,
  end: Date | string,
  timezone: string
): string {
  return `${formatTime(start, timezone)} - ${formatTime(end, timezone)}`
}

/**
 * Get day of week from date
 */
export function getDayOfWeek(date: Date): keyof AvailableHours {
  const days: (keyof AvailableHours)[] = [
    'sunday',
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
  ]
  return days[date.getDay()]
}

/**
 * Check if a day is available based on settings
 */
export function isDayAvailable(
  date: Date,
  availableHours: AvailableHours
): boolean {
  const day = getDayOfWeek(date)
  return availableHours[day].enabled && availableHours[day].slots.length > 0
}

/**
 * Get available dates for the next N days
 */
export function getAvailableDates(
  availableHours: AvailableHours,
  maxDays: number,
  minimumNoticeHours: number,
  timezone: string
): Date[] {
  const dates: Date[] = []
  const now = toZonedTime(new Date(), timezone)
  const startDate = addDays(now, Math.ceil(minimumNoticeHours / 24))

  for (let i = 0; i < maxDays; i++) {
    const date = addDays(startOfDay(startDate), i)
    if (isDayAvailable(date, availableHours)) {
      dates.push(date)
    }
  }

  return dates
}

/**
 * Parse name into first and last name
 */
export function parseName(fullName: string): {
  firstName: string
  lastName?: string
} {
  const parts = fullName.trim().split(/\s+/)
  if (parts.length === 1) {
    return { firstName: parts[0] }
  }
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' '),
  }
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

/**
 * Validate phone number (basic)
 */
export function isValidPhone(phone: string): boolean {
  return /^\+?[\d\s\-\(\)]{10,}$/.test(phone)
}

/**
 * Generate a unique booking reference
 */
export function generateBookingReference(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let result = ''
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

/**
 * Slugify a string for URL
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/--+/g, '-')
    .trim()
}

/**
 * Get timezone display name
 */
export function getTimezoneDisplay(timezone: string): string {
  try {
    const options = { timeZone: timezone, timeZoneName: 'short' as const }
    const formatter = new Intl.DateTimeFormat('en-US', options)
    const parts = formatter.formatToParts(new Date())
    const tz = parts.find((p) => p.type === 'timeZoneName')
    return tz?.value || timezone
  } catch {
    return timezone
  }
}

/**
 * Common timezones for dropdown
 */
export const commonTimezones = [
  { value: 'America/New_York', label: 'Eastern Time (ET)' },
  { value: 'America/Chicago', label: 'Central Time (CT)' },
  { value: 'America/Denver', label: 'Mountain Time (MT)' },
  { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
  { value: 'America/Phoenix', label: 'Arizona (MST)' },
  { value: 'America/Anchorage', label: 'Alaska (AKT)' },
  { value: 'Pacific/Honolulu', label: 'Hawaii (HST)' },
  { value: 'Europe/London', label: 'London (GMT/BST)' },
  { value: 'Europe/Paris', label: 'Paris (CET/CEST)' },
  { value: 'Europe/Berlin', label: 'Berlin (CET/CEST)' },
  { value: 'Asia/Tokyo', label: 'Tokyo (JST)' },
  { value: 'Asia/Shanghai', label: 'Shanghai (CST)' },
  { value: 'Asia/Singapore', label: 'Singapore (SGT)' },
  { value: 'Australia/Sydney', label: 'Sydney (AEST)' },
]

/**
 * Sleep utility for async operations
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Retry an async operation with exponential backoff
 */
export async function retry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  let lastError: Error | null = null
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error as Error
      if (attempt < maxRetries - 1) {
        await sleep(baseDelay * Math.pow(2, attempt))
      }
    }
  }
  
  throw lastError
}
