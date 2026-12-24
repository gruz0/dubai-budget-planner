import { describe, expect, it } from 'vitest'
import { calculateBudget, FIGURES_CHECKED } from './budget-calculator'
import { initialBudgetData } from './initial-budget-data'
import { generatePrintHTML } from './print-report'
import { APP_HOST } from './site'

describe('generatePrintHTML', () => {
  const html = generatePrintHTML(initialBudgetData, calculateBudget(initialBudgetData))

  it('renders a standalone printable document', () => {
    expect(html.startsWith('<!DOCTYPE html>')).toBe(true)
    expect(html).toContain('<title>Dubai Move-in Budget Report</title>')
    expect(html).toContain('window.print()')
  })

  it('credits the app and stays free of external resources', () => {
    expect(html).toContain(APP_HOST)
    expect(html).not.toMatch(/<(script|link|img)[^>]+(src|href)=/)
  })

  it('says when the figures were checked', () => {
    expect(html).toContain(FIGURES_CHECKED)
  })

  it('follows the display currency', () => {
    const inDollars = {
      ...initialBudgetData,
      preferences: { ...initialBudgetData.preferences, displayCurrency: 'USD' as const },
    }
    const report = generatePrintHTML(inDollars, calculateBudget(inDollars))

    expect(html).toContain('AED 178')
    expect(report).toContain('USD 49')
  })

  it('includes the housing fee and the month-one cash', () => {
    const noFee = { ...initialBudgetData, rent: { ...initialBudgetData.rent, housingFee: false } }

    expect(html).toContain('Housing fee (5% of rent):')
    expect(html).toContain('AED 31,466')
    expect(generatePrintHTML(noFee, calculateBudget(noFee))).not.toContain('Housing fee')
  })

  it('does not show an overspent budget as healthy savings', () => {
    const overspent = { ...initialBudgetData, income: { ...initialBudgetData.income, monthlyAmount: 1000 } }

    expect(html).toContain('summary-card savings savings-good')
    expect(generatePrintHTML(overspent, calculateBudget(overspent))).toContain('summary-card savings savings-negative')
  })

  it('does not show savings when there is no income', () => {
    const noIncome = { ...initialBudgetData, income: { ...initialBudgetData.income, monthlyAmount: 0 } }
    const report = generatePrintHTML(noIncome, calculateBudget(noIncome))

    expect(report).toContain('No income entered')
    expect(report).toContain('Monthly Income: not entered')
    expect(report).not.toContain('AED -')
  })

  it('escapes text', () => {
    const rent = { ...initialBudgetData.rent, area: '<script>alert(1)</script>', building: 'A & "B"' }
    const report = generatePrintHTML({ ...initialBudgetData, rent }, calculateBudget({ ...initialBudgetData, rent }))

    expect(report).toContain('Area: &lt;script&gt;alert(1)&lt;/script&gt;')
    expect(report).toContain('Building: A &amp; &quot;B&quot;')
  })

  it('shows optional lines only when they have a cost', () => {
    const withGas = {
      ...initialBudgetData,
      utilities: { ...initialBudgetData.utilities, gas: { enabled: true, deposit: 750, monthlyAmount: 30 } },
    }

    expect(html).not.toContain('Gas deposit:')
    expect(generatePrintHTML(withGas, calculateBudget(withGas))).toContain('Gas deposit:')
  })

  it('lists the refundable deposits with their claim dates, and leaves the cooling fee out of them', () => {
    const { rent, utilities } = initialBudgetData
    const withCooling = {
      ...initialBudgetData,
      rent: { ...rent, rentStartDate: '2027-01-01' },
      utilities: { ...utilities, districtCooling: { ...utilities.districtCooling, enabled: true } },
    }
    const report = generatePrintHTML(withCooling, calculateBudget(withCooling))
    const deposits = report.slice(report.indexOf('<h2>Refundable Deposits</h2>'))

    expect(report).toContain('Cooling activation:')
    expect(deposits).toContain('<strong>District cooling deposit</strong>, claim from Dec 18, 2027')
    expect(deposits).toContain('AED 8,000')
  })

  it('leaves the refundable deposits out when there are none', () => {
    const { rent, utilities } = initialBudgetData
    const none = {
      ...initialBudgetData,
      rent: { ...rent, securityDeposit: { type: 'fixed' as const, value: 0 } },
      utilities: { ...utilities, dewa: { ...utilities.dewa, enabled: false } },
    }

    expect(generatePrintHTML(none, calculateBudget(none))).not.toContain('Refundable Deposits')
  })
})
