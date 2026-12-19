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
