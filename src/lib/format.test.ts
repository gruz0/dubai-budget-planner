import { describe, expect, it } from 'vitest'
import { formatMoney } from './format'

describe('formatMoney', () => {
  it('keeps dirhams as they are', () => {
    expect(formatMoney(44120.4, { displayCurrency: 'AED', exchangeRate: 3.67 })).toBe('AED 44,120')
  })

  it('converts to dollars at the preference rate', () => {
    expect(formatMoney(36700, { displayCurrency: 'USD', exchangeRate: 3.67 })).toBe('USD 10,000')
  })
})
