import type { BudgetResults } from './budget-calculator'
import { addDays } from './utils'

export type DepositId = 'landlord' | 'dewa' | 'cooling' | 'gas'

export interface RefundableDeposit {
  id: DepositId
  name: string
  amount: number
  description: string
  /** YYYY-MM-DD, or null until a lease start date is set */
  claimFrom: string | null
  steps: string[]
}

// How long before the end of the lease to start on each deposit
const LEAD_DAYS: Record<DepositId, number> = {
  landlord: 0,
  dewa: 7,
  cooling: 14,
  gas: 14,
}

const DEPOSITS: Record<DepositId, Pick<RefundableDeposit, 'name' | 'description' | 'steps'>> = {
  landlord: {
    name: 'Apartment security deposit',
    description: 'Held by the landlord, who can deduct unpaid bills and damage beyond normal wear',
    steps: [
      'Settle the final DEWA, cooling and gas bills, and keep the clearance certificates.',
      'Do the handover inspection with the landlord or agent, take photos, and return the keys.',
      'Ask the landlord for the deposit in writing.',
    ],
  },
  // https://dewa.gov.ae/en/about-us/service-guide/consumer-services/move-out (checked December 2026)
  // The closing fee is AED 125 for small meters or AED 300 for large ones, plus 10 knowledge and 10 innovation
  dewa: {
    name: 'DEWA security deposit',
    description: 'Refunded when you close the account, less the final bill',
    steps: [
      'Pay any outstanding DEWA bills. Closing the account costs AED 145 for a flat or AED 320 for a villa.',
      'Send the move-out request with the date and refund method. A bank transfer needs proof of an IBAN in your name.',
      'The final bill comes within 24 working hours of that date and is taken out of the deposit. You pay any difference.',
      'DEWA refunds the rest, and sends the clearance certificate once the final bill is settled.',
    ],
  },
  // https://www.emicool.com/customers and https://aquacool.me/faqs/ (checked December 2026)
  cooling: {
    name: 'District cooling deposit',
    description: 'Refunded when you close the account, less the final bill. The activation fee is not refunded',
    steps: [
      'Pay the cooling invoices you have received so far.',
      'Send the provider its cancellation documents and your IBAN.',
      'The provider takes the final bill out of the deposit and refunds the rest by bank transfer or cheque.',
    ],
  },
  gas: {
    name: 'Gas security deposit',
    description: 'Refunded when you close the account. The connection fee is not refunded',
    steps: [
      'Ask the gas supplier to close the account, and how it pays the deposit back.',
      'Settle the final bill and ask for a clearance certificate.',
    ],
  },
}

/** The day a one-year lease from a YYYY-MM-DD date ends. */
export function leaseEndDate(rentStartDate: string): string {
  const date = new Date(rentStartDate)
  date.setUTCFullYear(date.getUTCFullYear() + 1)
  return date.toISOString().slice(0, 10)
}

/** The day to start claiming a deposit, for a lease that ends on a YYYY-MM-DD date. */
export function depositClaimDate(id: DepositId, leaseEnd: string): string {
  return addDays(leaseEnd, -LEAD_DAYS[id])
}

/** The deposits in this budget that come back after moving out. */
export function getRefundableDeposits(
  { securityDeposit, dewaDeposit, coolingDeposit, gasDeposit }: BudgetResults['upfront'],
  rentStartDate: string,
): RefundableDeposit[] {
  const amounts: [DepositId, number][] = [
    ['landlord', securityDeposit],
    ['dewa', dewaDeposit],
    ['cooling', coolingDeposit],
    ['gas', gasDeposit],
  ]

  return amounts
    .filter(([, amount]) => amount > 0)
    .map(([id, amount]) => ({
      id,
      amount,
      claimFrom: rentStartDate ? depositClaimDate(id, leaseEndDate(rentStartDate)) : null,
      ...DEPOSITS[id],
    }))
}
