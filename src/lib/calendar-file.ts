import type { ImportantTask } from './important-tasks'
import { addDays } from './utils'

// The iCalendar format, RFC 5545: https://www.rfc-editor.org/rfc/rfc5545
const MAX_LINE_BYTES = 75
const ALERT_HOUR = 9

const encoder = new TextEncoder()

function escapeText(text: string) {
  return text.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n')
}

// A long line goes on in the next one, which starts with a space. The limit is in bytes, not characters
function foldLine(line: string) {
  let folded = ''
  let bytes = 0
  for (const character of line) {
    const size = encoder.encode(character).length
    if (bytes + size > MAX_LINE_BYTES) {
      folded += '\r\n '
      bytes = 1
    }
    folded += character
    bytes += size
  }
  return folded
}

const compactDate = (date: string) => date.replaceAll('-', '')

/**
 * All-day events for the given tasks, without any amounts: people share calendars and sync them online.
 * `leaseId` keeps the reminders of one lease from replacing those of another.
 */
export function createCalendar(tasks: ImportantTask[], leaseId: string, now: Date = new Date()): string {
  const createdAt = now.toISOString().replace(/[-:]|\.\d+/g, '')

  const events = tasks.flatMap(({ id, title, description, date, alertDays }) => [
    'BEGIN:VEVENT',
    `UID:${id}-${leaseId}@dubai-budget-planner`,
    `DTSTAMP:${createdAt}`,
    `DTSTART;VALUE=DATE:${compactDate(date)}`,
    // The end of an all-day event is the day after it
    `DTEND;VALUE=DATE:${compactDate(addDays(date, 1))}`,
    `SUMMARY:${escapeText(title)}`,
    `DESCRIPTION:${escapeText(description)}`,
    'TRANSP:TRANSPARENT',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeText(title)}`,
    // Counted from midnight at the start of the event
    `TRIGGER:-PT${alertDays * 24 - ALERT_HOUR}H`,
    'END:VALARM',
    'END:VEVENT',
  ])

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//gruz0//Dubai Budget Planner//EN',
    'CALSCALE:GREGORIAN',
    ...events,
    'END:VCALENDAR',
  ]
    .map((line) => `${foldLine(line)}\r\n`)
    .join('')
}
