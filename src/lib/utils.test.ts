import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { formatDate, monthLabel } from './utils'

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
