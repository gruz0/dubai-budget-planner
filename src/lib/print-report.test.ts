import { describe, expect, it } from 'vitest'
import { calculateBudget } from './budget-calculator'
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

  it('shows optional lines only when they have a cost', () => {
    const withGas = {
      ...initialBudgetData,
      utilities: { ...initialBudgetData.utilities, gas: { enabled: true, deposit: 750, monthlyAmount: 30 } },
    }

    expect(html).not.toContain('Gas deposit:')
    expect(generatePrintHTML(withGas, calculateBudget(withGas))).toContain('Gas deposit:')
  })
})
