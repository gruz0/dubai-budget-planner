import { describe, expect, it } from 'vitest'
import { type BudgetData, calculateBudget } from './budget-calculator'
import { initialBudgetData } from './initial-budget-data'
import { getCalendarNotes, getYearlyExpenses } from './yearly-calendar'

function yearFor(rent: Partial<BudgetData['rent']>) {
  const data = {
    ...initialBudgetData,
    rent: { ...initialBudgetData.rent, annualRent: 120_000, rentStartDate: '2027-01-31', ...rent },
  }
  const results = calculateBudget(data)
  return { months: getYearlyExpenses(data, results), results }
}

describe('getYearlyExpenses', () => {
  it('needs a rent start date', () => {
    expect(yearFor({ rentStartDate: '' }).months).toEqual([])
  })

  it('covers twelve months from the start date', () => {
    const { months } = yearFor({})

    expect(months).toHaveLength(12)
    expect(months[0].month).toBe('Jan 2027')
    expect(months[1].month).toBe('Feb 2027')
    expect(months[11].month).toBe('Dec 2027')
  })

  it.each([
    [1, [0]],
    [2, [0, 6]],
    [3, [0, 4, 8]],
    [4, [0, 3, 6, 9]],
    [6, [0, 2, 4, 6, 8, 10]],
    [12, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]],
  ] as const)('spreads %i cheques over the year', (numberOfCheques, expected) => {
    const { months } = yearFor({ numberOfCheques })
    const chequeMonths = months.filter(({ rentCheque }) => rentCheque > 0)

    expect(chequeMonths.map(({ monthIndex }) => monthIndex)).toEqual(expected)
    expect(chequeMonths.every(({ rentCheque }) => rentCheque === 120_000 / numberOfCheques)).toBe(true)
  })

  it('adds up to the up-front and monthly totals', () => {
    const { months, results } = yearFor({ numberOfCheques: 4 })
    const bills = results.monthly.total - results.monthly.rent

    expect(months[0].total).toBe(results.upfront.total + bills)
    expect(months[1].total).toBe(bills)
    expect(months[3].total).toBe(30_000 + bills)
    expect(months.slice(1).every(({ oneTimeExpenses }) => oneTimeExpenses === 0)).toBe(true)
  })

  it('marks the months far above the average', () => {
    const big = yearFor({ numberOfCheques: 4 }).months.filter((month) => month.isBigPaymentMonth)

    expect(big.map(({ monthIndex }) => monthIndex)).toEqual([0, 3, 6, 9])
  })
})

describe('getCalendarNotes', () => {
  it('explains the big months only when there are some', () => {
    const quarterly = yearFor({ numberOfCheques: 4 })
    const { results } = quarterly

    expect(getCalendarNotes(quarterly.months, results)).toEqual([
      '▲ A month that costs more than 1.5× the monthly average.',
    ])
    expect(getCalendarNotes(quarterly.months.slice(1, 3), results)).toEqual([])
  })

  it('says when the amounts include a sponsor’s share', () => {
    const data = {
      ...initialBudgetData,
      sponsorship: { ...initialBudgetData.sponsorship, enabled: true, rentChequesFromSponsor: 1 },
    }
    const results = calculateBudget(data)

    expect(getCalendarNotes(getYearlyExpenses(data, results), results)).toContain(
      'Amounts include what your sponsor pays.',
    )
  })
})
