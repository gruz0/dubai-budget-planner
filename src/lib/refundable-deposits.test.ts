import { describe, expect, it } from 'vitest'
import { calculateBudget } from './budget-calculator'
import { initialBudgetData } from './initial-budget-data'
import { depositClaimDate, getRefundableDeposits, leaseEndDate } from './refundable-deposits'

const { utilities } = initialBudgetData
const { upfront } = calculateBudget({
  ...initialBudgetData,
  utilities: {
    ...utilities,
    districtCooling: { ...utilities.districtCooling, enabled: true },
    gas: { ...utilities.gas, enabled: true },
  },
})

describe('getRefundableDeposits', () => {
  it('lists only the deposits in the budget, without the one-time fees', () => {
    const amounts = (costs: typeof upfront) =>
      getRefundableDeposits(costs, '2027-01-01').map(({ id, amount }) => [id, amount])

    expect(amounts(upfront)).toEqual([
      ['landlord', 4000],
      ['dewa', 2000],
      ['cooling', 2000],
      ['gas', 750],
    ])
    expect(amounts(calculateBudget(initialBudgetData).upfront)).toEqual([
      ['landlord', 4000],
      ['dewa', 2000],
    ])
  })

  it('has no claim dates without a lease start date', () => {
    expect(getRefundableDeposits(upfront, '').every(({ claimFrom }) => claimFrom === null)).toBe(true)
  })
})

describe('leaseEndDate', () => {
  it('is a year after the start', () => {
    expect(leaseEndDate('2027-01-01')).toBe('2028-01-01')
  })

  it('handles a lease that starts on 29 February', () => {
    expect(leaseEndDate('2028-02-29')).toBe('2029-03-01')
  })
})

describe('depositClaimDate', () => {
  it('counts back from the end of the lease', () => {
    expect(depositClaimDate('landlord', '2028-01-01')).toBe('2028-01-01')
    expect(depositClaimDate('dewa', '2028-01-01')).toBe('2027-12-25')
    expect(depositClaimDate('cooling', '2028-01-01')).toBe('2027-12-18')
  })
})
