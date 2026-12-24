import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { addDays, addMonths, formatDate, monthLabel } from './utils'

// West of UTC is where a date-only string slips to the previous day
describe('dates in a time zone behind UTC', () => {
  beforeAll(() => {
    vi.stubEnv('TZ', 'America/New_York')
  })

  afterAll(() => {
    vi.unstubAllEnvs()
  })

  it('shows the day that was entered', () => {
    expect(formatDate('2027-01-01')).toBe('Jan 1, 2027')
  })

  it('starts the calendar in the month of the start date', () => {
    expect([0, 1, 2].map((offset) => monthLabel('2027-01-01', offset))).toEqual(['Jan 2027', 'Feb 2027', 'Mar 2027'])
  })

  it('does not skip a short month after a start on the 31st', () => {
    expect(monthLabel('2027-01-31', 1)).toBe('Feb 2027')
  })
})

describe('addMonths', () => {
  it('stops at the last day of a shorter month', () => {
    expect(addMonths('2027-11-30', 3)).toBe('2028-02-29')
    expect(addMonths('2027-08-31', 1)).toBe('2027-09-30')
    expect(addMonths('2027-10-15', 3)).toBe('2028-01-15')
  })
})

// The clocks change between the two dates here, which used to move a reminder by a day
describe.each(['Asia/Dubai', 'Europe/London', 'America/New_York', 'Pacific/Auckland'])('date steps in %s', (zone) => {
  beforeAll(() => {
    vi.stubEnv('TZ', zone)
  })

  afterAll(() => {
    vi.unstubAllEnvs()
  })

  it('lands on the same day everywhere', () => {
    expect(addDays('2028-01-01', -90)).toBe('2027-10-03')
    expect(addMonths('2028-01-01', -3)).toBe('2027-10-01')
    expect(addMonths('2027-06-01', 9)).toBe('2028-03-01')
  })
})
