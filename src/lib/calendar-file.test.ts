import { describe, expect, it } from 'vitest'
import { createCalendar } from './calendar-file'
import type { ImportantTask } from './important-tasks'

const task: ImportantTask = {
  id: 'rent-cheque-2',
  type: 'rent_cheque',
  title: 'Rent Cheque 2 of 4',
  description: 'Short',
  date: '2027-12-31',
  amount: { label: 'Cheque amount', value: 12345 },
  alertDays: 3,
}

const create = (changes: Partial<ImportantTask> = {}) =>
  createCalendar([{ ...task, ...changes }], '2027-01-01', new Date('2026-12-25T08:30:15.123Z'))

describe('createCalendar', () => {
  it('writes an all-day event with an alert at nine in the morning', () => {
    expect(create().split('\r\n')).toEqual([
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//gruz0//Dubai Budget Planner//EN',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      'UID:rent-cheque-2-2027-01-01@dubai-budget-planner',
      'DTSTAMP:20261225T083015Z',
      'DTSTART;VALUE=DATE:20271231',
      'DTEND;VALUE=DATE:20280101',
      'SUMMARY:Rent Cheque 2 of 4',
      'DESCRIPTION:Short',
      'TRANSP:TRANSPARENT',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'DESCRIPTION:Rent Cheque 2 of 4',
      'TRIGGER:-PT63H',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR',
      '',
    ])
  })

  it('leaves the amounts out', () => {
    expect(create()).not.toContain('12345')
  })

  it('escapes the characters that have a meaning in the format', () => {
    expect(create({ description: 'a, b; c\\d\ne' })).toContain('DESCRIPTION:a\\, b\\; c\\\\d\\ne\r\n')
  })

  it('folds long lines by bytes and loses nothing', () => {
    const description = 'Most contracts require 90 days’ notice – '.repeat(6).trim()
    const calendar = create({ description })
    const bytes = calendar.split('\r\n').map((line) => new TextEncoder().encode(line).length)

    expect(Math.max(...bytes)).toBeLessThanOrEqual(75)
    expect(calendar.replaceAll('\r\n ', '')).toContain(`DESCRIPTION:${description}\r\n`)
  })
})
