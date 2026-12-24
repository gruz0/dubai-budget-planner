import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

// Utility function to merge class names
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Keeps a number inside [min, max]; non-numeric input falls back to min
export function clamp(value: number, min: number, max: number) {
  if (Number.isNaN(value)) return min
  return Math.min(Math.max(value, min), max)
}

// Utility function to format date from YYYY-MM-DD to MMM D, YYYY
export function formatDate(date: string) {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    // A bare YYYY-MM-DD parses as UTC midnight; reading it in local time shows the day before west of UTC
    timeZone: date.length === 10 ? 'UTC' : undefined,
  }).format(new Date(date))
}

// "Jan 2027" for the month that is `offset` months after a YYYY-MM-DD date
export function monthLabel(date: string, offset: number) {
  const start = new Date(date)
  // Counting from the 1st keeps a start on the 31st from skipping short months
  const month = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + offset, 1))
  return new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(month)
}

/** Moves a YYYY-MM-DD date by whole days, the same in every time zone. */
export function addDays(date: string, days: number) {
  const result = new Date(date)
  result.setUTCDate(result.getUTCDate() + days)
  return result.toISOString().slice(0, 10)
}

/** Moves a YYYY-MM-DD date by whole months. A day the month does not have becomes its last day. */
export function addMonths(date: string, months: number) {
  const result = new Date(date)
  const day = result.getUTCDate()
  result.setUTCMonth(result.getUTCMonth() + months, 1)
  const lastDay = new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate()
  result.setUTCDate(Math.min(day, lastDay))
  return result.toISOString().slice(0, 10)
}

/** Today as YYYY-MM-DD in the visitor's own time zone; the Swedish locale writes dates that way. */
export function today() {
  return new Date().toLocaleDateString('sv-SE')
}

export function downloadFile(file: Blob, name: string) {
  const url = URL.createObjectURL(file)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = name
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
