import type { BudgetData, BudgetResults } from './budget-calculator'
import { monthLabel } from './utils'

export interface MonthlyExpense {
  month: string
  monthIndex: number
  rentCheque: number
  housingFee: number
  dewa: number
  districtCooling: number
  internet: number
  gas: number
  transport: number
  food: number
  schooling: number
  extras: number
  oneTimeExpenses: number
  total: number
  isBigPaymentMonth: boolean
}

// How far above the monthly average a month has to be to count as a big one
const BIG_PAYMENT_FACTOR = 1.5

/** The 12 months from the rent start date, before any sponsor's share; empty until that date is set. */
export function getYearlyExpenses({ rent, utilities }: BudgetData, results: BudgetResults): MonthlyExpense[] {
  if (!rent.rentStartDate) return []

  const { upfront, monthly } = results
  const oneTimeExpenses =
    upfront.brokerFee +
    upfront.securityDeposit +
    upfront.dewaDeposit +
    upfront.dewaConnection +
    upfront.coolingDeposit +
    upfront.coolingActivation +
    upfront.gasDeposit +
    upfront.ejari +
    upfront.appliances +
    upfront.movingServices +
    upfront.relocationServices

  const bills = {
    housingFee: monthly.housingFee,
    dewa: utilities.dewa.enabled ? utilities.dewa.monthlyUsage : 0,
    districtCooling: utilities.districtCooling.enabled ? utilities.districtCooling.monthlyAmount : 0,
    internet: utilities.internet.enabled ? utilities.internet.monthlyAmount : 0,
    gas: utilities.gas.enabled ? utilities.gas.monthlyAmount : 0,
    transport: monthly.transport,
    food: monthly.food,
    schooling: monthly.schooling,
    extras: monthly.extras,
  }
  const billsTotal = Object.values(bills).reduce((sum, amount) => sum + amount, 0)

  const months = Array.from({ length: 12 }, (_, monthIndex) => {
    const isChequeMonth = monthIndex % (12 / rent.numberOfCheques) === 0
    const rentCheque = isChequeMonth ? rent.annualRent / rent.numberOfCheques : 0
    const oneTime = monthIndex === 0 ? oneTimeExpenses : 0
    return {
      month: monthLabel(rent.rentStartDate, monthIndex),
      monthIndex,
      rentCheque,
      ...bills,
      oneTimeExpenses: oneTime,
      total: rentCheque + billsTotal + oneTime,
    }
  })

  const average = months.reduce((sum, { total }) => sum + total, 0) / 12
  return months.map((month) => ({ ...month, isBigPaymentMonth: month.total > average * BIG_PAYMENT_FACTOR }))
}

/** What a reader needs to know about the amounts, the same on the page and in the report. */
export function getCalendarNotes(months: MonthlyExpense[], { upfront, monthly }: BudgetResults): string[] {
  const notes: string[] = []
  if (months.some((month) => month.isBigPaymentMonth)) {
    notes.push(`▲ A month that costs more than ${BIG_PAYMENT_FACTOR}× the monthly average.`)
  }
  if ((upfront.sponsorPay ?? 0) > 0 || (monthly.sponsorPay ?? 0) > 0) {
    notes.push('Amounts include what your sponsor pays.')
  }
  return notes
}
