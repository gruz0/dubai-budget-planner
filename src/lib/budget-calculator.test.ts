import { describe, expect, it } from 'vitest'
import {
  BUDGET_TEMPLATES,
  type BudgetData,
  calculateBudget,
  compareCheques,
  defaultRentStartDate,
  fillFromTemplate,
  getPublicTransportCost,
  getSavingsLevel,
  HIGH_RENT_SHARE,
} from './budget-calculator'
import { initialBudgetData } from './initial-budget-data'

function budget(overrides: Partial<BudgetData> = {}): BudgetData {
  return { ...initialBudgetData, ...overrides }
}

describe('calculateBudget', () => {
  it('adds up the default up-front costs', () => {
    const { upfront } = calculateBudget(budget())

    expect(upfront).toMatchObject({
      rentFirstCheque: 20000,
      brokerFee: 4200,
      securityDeposit: 4000,
      dewaDeposit: 2000,
      dewaConnection: 155,
      ejari: 178,
      coolingDeposit: 0,
      gasDeposit: 0,
      total: 30533,
    })
    expect(upfront.youPay).toBeUndefined()
    expect(upfront.sponsorPay).toBeUndefined()
  })

  it('derives the monthly budget and savings from the default income', () => {
    const { monthly, savings } = calculateBudget(budget())

    expect(monthly.rent).toBe(6667)
    expect(monthly.utilities).toBe(600)
    expect(monthly.housingFee).toBe(333)
    expect(monthly.total).toBe(7600)
    expect(savings.monthlyAmount).toBe(7400)
    expect(savings.savingsRate).toBeCloseTo(49.33, 2)
  })

  it('sizes the first rent payment by the number of cheques', () => {
    const rent = { ...initialBudgetData.rent, annualRent: 120000 }

    expect(calculateBudget(budget({ rent: { ...rent, numberOfCheques: 1 } })).upfront.rentFirstCheque).toBe(120000)
    expect(calculateBudget(budget({ rent: { ...rent, numberOfCheques: 12 } })).upfront.rentFirstCheque).toBe(10000)
  })

  it('supports fixed broker fees and fixed security deposits', () => {
    const { upfront } = calculateBudget(
      budget({
        broker: { type: 'fixed', percentage: 5, fixedAmount: 3500 },
        rent: { ...initialBudgetData.rent, securityDeposit: { type: 'fixed', value: 6000 } },
      }),
    )

    expect(upfront.brokerFee).toBe(3500)
    expect(upfront.securityDeposit).toBe(6000)
  })

  it('charges the trustee centre price for Ejari in person', () => {
    const rent = { ...initialBudgetData.rent, ejari: { type: 'centres' as const } }

    expect(calculateBudget(budget({ rent })).upfront.ejari).toBe(220)
  })

  it('charges the villa DEWA connection for a villa deposit, and none when DEWA is off', () => {
    const { utilities } = initialBudgetData
    const villa = { ...utilities, dewa: { ...utilities.dewa, deposit: 4000 } }
    const off = { ...utilities, dewa: { ...utilities.dewa, enabled: false } }

    expect(calculateBudget(budget({ utilities: villa })).upfront.dewaConnection).toBe(330)
    expect(calculateBudget(budget({ utilities: off })).upfront.dewaConnection).toBe(0)
  })

  it('counts only enabled utilities', () => {
    const utilities = {
      ...initialBudgetData.utilities,
      districtCooling: { enabled: true, deposit: 2000, activationFee: 210, monthlyAmount: 400 },
      gas: { enabled: true, deposit: 750, monthlyAmount: 30 },
    }
    const { upfront, monthly } = calculateBudget(budget({ utilities }))

    expect(upfront.coolingDeposit).toBe(2000)
    expect(upfront.coolingActivation).toBe(210)
    expect(upfront.total).toBe(30533 + 2000 + 210 + 750)
    expect(upfront.gasDeposit).toBe(750)
    expect(monthly.utilities).toBe(1030)
  })

  it('converts a USD income to AED before calculating savings', () => {
    const { savings } = calculateBudget(
      budget({ income: { monthlyAmount: 5000, currency: 'USD', exchangeRate: 3.67 } }),
    )

    expect(savings.monthlyAmount).toBe(Math.round(5000 * 3.67 - 7600))
  })

  it('splits costs with a sponsor without changing the totals', () => {
    const unsponsored = calculateBudget(budget())
    const { upfront, monthly } = calculateBudget(
      budget({
        sponsorship: {
          enabled: true,
          rentChequesFromSponsor: 2,
          broker: { type: 'percentage', value: 100 },
          securityDeposit: { type: 'fixed', value: 1000 },
        },
      }),
    )

    expect(upfront.total).toBe(unsponsored.upfront.total)
    expect(upfront.sponsorPay).toBe(20000 + 4200 + 1000)
    expect(upfront.youPay).toBe(upfront.total - 25200)
    expect(monthly.sponsorPay).toBe(3334)
    expect(monthly.youPay).toBe(monthly.total - 3334)
  })

  it('leaves the cooling activation fee with you when a sponsor pays', () => {
    const { utilities } = initialBudgetData
    const cooling = { ...utilities, districtCooling: { ...utilities.districtCooling, enabled: true } }
    const { upfront } = calculateBudget(
      budget({ utilities: cooling, sponsorship: { enabled: true, rentChequesFromSponsor: 1 } }),
    )

    expect(upfront.youPay).toBe(upfront.total - 20000)
  })

  it('caps percentages at 100 and sponsor cheques at the cheque count', () => {
    const { upfront, monthly } = calculateBudget(
      budget({
        broker: { type: 'percentage', percentage: 250, fixedAmount: 0 },
        rent: { ...initialBudgetData.rent, securityDeposit: { type: 'percentage', value: 400 } },
        sponsorship: { enabled: true, rentChequesFromSponsor: 9, dewaDeposit: { type: 'percentage', value: 300 } },
      }),
    )

    expect(upfront.brokerFee).toBe(84000)
    expect(upfront.securityDeposit).toBe(80000)
    expect(monthly.sponsorPay).toBe(monthly.rent)
    expect(monthly.youPay).toBe(monthly.total - monthly.rent)
    expect(upfront.sponsorPay).toBe(20000 + 2000)
  })

  it('leaves the housing fee out when it is turned off', () => {
    const { monthly } = calculateBudget(budget({ rent: { ...initialBudgetData.rent, housingFee: false } }))

    expect(monthly.housingFee).toBe(0)
    expect(monthly.total).toBe(7267)
  })

  it('counts the first cheque once in the month-one cash', () => {
    const { upfront, monthly, monthOneCash } = calculateBudget(budget())

    expect(monthOneCash).toBe(30533 + 333 + 600)
    expect(monthOneCash).toBe(upfront.total + monthly.total - monthly.rent)
  })

  it('counts only your own share in the month-one cash and the rent share', () => {
    const { monthOneCash, rentShare } = calculateBudget(
      budget({ sponsorship: { enabled: true, rentChequesFromSponsor: 2 } }),
    )

    expect(monthOneCash).toBe(30533 - 20000 + 933)
    expect(rentShare).toBeCloseTo((3333 / 15000) * 100, 2)
  })

  it('gives rent as a share of income, or null without an income', () => {
    const noIncome = budget({ income: { monthlyAmount: 0, currency: 'AED', exchangeRate: 3.67 } })

    expect(calculateBudget(budget()).rentShare).toBeCloseTo(44.45, 2)
    expect(calculateBudget(noIncome).rentShare).toBeNull()
  })

  it('reports a zero savings rate when there is no income', () => {
    const { savings } = calculateBudget(budget({ income: { monthlyAmount: 0, currency: 'AED', exchangeRate: 3.67 } }))

    expect(savings.savingsRate).toBe(0)
  })
})

describe('getSavingsLevel', () => {
  it.each([
    [-1, -0.1, 'negative'],
    [0, 0, 'low'],
    [999, 9.99, 'low'],
    [1000, 10, 'moderate'],
    [1999, 19.99, 'moderate'],
    [2000, 20, 'good'],
  ])('rates savings of %d (%d%%) as %s', (monthlyAmount, savingsRate, level) => {
    expect(getSavingsLevel({ monthlyAmount, savingsRate })).toBe(level)
  })
})

describe('compareCheques', () => {
  const withCheques = (numberOfCheques: number) => budget({ rent: { ...initialBudgetData.rent, numberOfCheques } })

  it('shows what each number of cheques does to the cash needed', () => {
    expect(compareCheques(budget())).toEqual([
      { cheques: 1, chequeAmount: 80000, upfront: 90533, sponsorPays: 0, monthOneCash: 91466 },
      { cheques: 2, chequeAmount: 40000, upfront: 50533, sponsorPays: 0, monthOneCash: 51466 },
      { cheques: 3, chequeAmount: 26667, upfront: 37200, sponsorPays: 0, monthOneCash: 38133 },
      { cheques: 4, chequeAmount: 20000, upfront: 30533, sponsorPays: 0, monthOneCash: 31466 },
      { cheques: 6, chequeAmount: 13333, upfront: 23866, sponsorPays: 0, monthOneCash: 24799 },
      { cheques: 12, chequeAmount: 6667, upfront: 17200, sponsorPays: 0, monthOneCash: 18133 },
    ])
  })

  it('keeps the same rows whatever is selected', () => {
    for (const cheques of [1, 2, 3, 4, 6, 12]) {
      expect(compareCheques(withCheques(cheques))).toEqual(compareCheques(budget()))
    }
  })

  it('leaves out what the sponsor pays', () => {
    const options = compareCheques(
      budget({ sponsorship: { enabled: true, securityDeposit: { type: 'percentage', value: 100 } } }),
    )

    expect(options.find((option) => option.cheques === 4)).toMatchObject({
      upfront: 26533,
      sponsorPays: 4000,
      monthOneCash: 27466,
    })
  })

  it('has nothing to compare without a rent or when the sponsor pays cheques', () => {
    const sponsorship = { enabled: true, rentChequesFromSponsor: 2 }

    expect(compareCheques(budget({ rent: { ...initialBudgetData.rent, annualRent: 0 } }))).toEqual([])
    expect(compareCheques(budget({ sponsorship }))).toEqual([])
    expect(compareCheques(budget({ sponsorship: { ...sponsorship, enabled: false } }))).toHaveLength(6)
  })
})

describe('defaultRentStartDate', () => {
  it('is the first day of the following month', () => {
    expect(defaultRentStartDate(new Date(2026, 9, 5))).toBe('2026-11-01')
    expect(defaultRentStartDate(new Date(2026, 0, 31))).toBe('2026-02-01')
  })

  it('rolls over into the next year', () => {
    expect(defaultRentStartDate(new Date(2026, 11, 15))).toBe('2027-01-01')
  })
})

describe('budget templates', () => {
  it('have unique ids, because ?template=<id> links depend on them', () => {
    const ids = BUDGET_TEMPLATES.map((template) => template.id)

    expect(new Set(ids).size).toBe(ids.length)
  })

  it.each(BUDGET_TEMPLATES)('$id does not open with the high rent warning', (template) => {
    const { rentShare } = calculateBudget(fillFromTemplate(initialBudgetData, template))

    expect(rentShare).toBeLessThanOrEqual(HIGH_RENT_SHARE)
  })

  it.each(BUDGET_TEMPLATES)('$id sets the DEWA bill and keeps the other utilities', (template) => {
    const utilities: BudgetData['utilities'] = {
      dewa: { enabled: true, deposit: 4000, monthlyUsage: 1 },
      districtCooling: { enabled: true, deposit: 1500, activationFee: 100, monthlyAmount: 350 },
      internet: { enabled: true, provider: 'virgin', monthlyAmount: 175 },
      gas: { enabled: true, deposit: 500, monthlyAmount: 45 },
    }

    expect(fillFromTemplate(budget({ utilities }), template).utilities).toEqual({
      ...utilities,
      dewa: { ...utilities.dewa, monthlyUsage: template.dewaMonthlyUsage },
    })
  })

  it.each([
    ['solo-unfurnished', 8950],
    ['couple-unfurnished', 18050],
    ['family-2children', 0],
    ['family-young-children', 18050],
  ])('%s keeps the full appliance list and adds up AED %i', (id, total) => {
    const template = BUDGET_TEMPLATES.find((candidate) => candidate.id === id)
    if (!template) throw new Error(`No starting point ${id}`)
    const { items, totalAmount } = fillFromTemplate(initialBudgetData, template).appliances

    expect(items.map((item) => item.id)).toEqual(initialBudgetData.appliances.items.map((item) => item.id))
    expect(totalAmount).toBe(total)
  })
})

describe('monthly prices', () => {
  it('adds fuel and Salik to the car rental', () => {
    const { monthly } = calculateBudget({
      ...initialBudgetData,
      transport: {
        ...initialBudgetData.transport,
        type: 'car',
        carRental: { category: 'sedan', monthlyAmount: 2000, salikCrossings: 20, fuelKmPerMonth: 1500 },
      },
    })

    // 100 litres at AED 3.16, and 20 crossings at AED 6.30
    expect(monthly.transport).toBe(2000 + 316 + 126)
  })

  it('charges each child aged 4 or under for nursery once, and only when it is included', () => {
    const schooling = (childrenAges: number[], nursery: boolean) =>
      calculateBudget({
        ...initialBudgetData,
        household: { adults: 2, children: childrenAges.length, childrenAges, nursery },
      }).monthly.schooling

    expect(schooling([2], true)).toBe(2500)
    expect(schooling([2, 4], true)).toBe(5000)
    expect(schooling([2], false)).toBe(0)
    // A primary school fee only: nobody here is young enough for a nursery
    expect(schooling([5], true)).toBe(2000)
  })

  it('charges the Young Family starting point for one nursery place', () => {
    const youngFamily = BUDGET_TEMPLATES.find((template) => template.id === 'family-young-children')
    const { monthly } = calculateBudget({ ...initialBudgetData, ...youngFamily?.data })

    expect(monthly.schooling).toBe(2500)
  })
})

describe('form helpers', () => {
  it('falls back to the one-zone pass for unknown zones', () => {
    expect(getPublicTransportCost(3)).toBe(350)
    expect(getPublicTransportCost(9)).toBe(140)
  })
})
