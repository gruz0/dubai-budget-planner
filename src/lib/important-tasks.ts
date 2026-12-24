import type { BudgetData, BudgetResults } from './budget-calculator'
import { depositClaimDate } from './refundable-deposits'
import { addDays, addMonths } from './utils'

type TaskType =
  | 'rent_cheque'
  | 'renewal_options'
  | 'lease_decision'
  | 'internet_disconnection'
  | 'clearance_certificate'
  | 'district_cooling_clearance'
  | 'final_inspection'
  | 'cleaning_repairs'
  | 'moving_out'
  | 'key_return'
  | 'deposit_return'

export interface ImportantTask {
  /** Unique within one lease */
  id: string
  type: TaskType
  title: string
  description: string
  /** YYYY-MM-DD */
  date: string
  /** Kept apart from the description, so that a calendar file can leave it out */
  amount?: { label: string; value: number }
  /** How many days ahead a calendar should alert */
  alertDays: number
}

// The usual notice for not renewing. Counted in days: three months can be only 89
const NOTICE_DAYS = 90
const RENEWAL_HEAD_START_DAYS = 14

/** The due dates of the cheques after the first, which is handed over with the contract. */
export function getLaterChequeDates({ rentStartDate, numberOfCheques }: BudgetData['rent']): string[] {
  return Array.from({ length: numberOfCheques - 1 }, (_, index) =>
    addMonths(rentStartDate, ((index + 1) * 12) / numberOfCheques),
  )
}

/** One reminder for each date from getLaterChequeDates, in the same order. */
export function getChequeTasks({ annualRent, numberOfCheques }: BudgetData['rent'], dates: string[]): ImportantTask[] {
  if (annualRent <= 0) return []

  return dates.map((date, index) => ({
    id: `rent-cheque-${index + 2}`,
    type: 'rent_cheque',
    title: `Rent Cheque ${index + 2} of ${numberOfCheques}`,
    description: 'Keep enough money in the account for the cheque to clear.',
    date,
    amount: { label: 'Cheque amount', value: annualRent / numberOfCheques },
    alertDays: 3,
  }))
}

/** What to do before and on the last day of the lease, earliest first. */
export function getLeaseEndTasks(
  utilities: BudgetData['utilities'],
  { securityDeposit }: BudgetResults['upfront'],
  leaseEnd: string,
): ImportantTask[] {
  const tasks: ImportantTask[] = [
    {
      id: 'renewal-options',
      type: 'renewal_options',
      title: 'Compare Renewing and Moving',
      description: 'Check current rents in your area. The usual deadline for notice is two weeks away.',
      date: addDays(leaseEnd, -NOTICE_DAYS - RENEWAL_HEAD_START_DAYS),
      alertDays: 1,
    },
    {
      id: 'lease-decision',
      type: 'lease_decision',
      title: 'Lease Renewal Decision',
      description: `Most contracts require ${NOTICE_DAYS} days’ notice if you don’t plan to renew.`,
      date: addDays(leaseEnd, -NOTICE_DAYS),
      alertDays: 7,
    },
    {
      id: 'internet-disconnection',
      type: 'internet_disconnection',
      title: 'Internet Disconnection',
      description:
        'Schedule 5–7 days before move-out. Allows time to settle bill, return router/modem, avoid extra charges.',
      date: addDays(leaseEnd, -7),
      alertDays: 1,
    },
    {
      id: 'final-inspection',
      type: 'final_inspection',
      title: 'Final Inspection Booking',
      description: 'Book final inspection with landlord or agent to confirm property condition.',
      date: addDays(leaseEnd, -7),
      alertDays: 1,
    },
    {
      id: 'cleaning-repairs',
      type: 'cleaning_repairs',
      title: 'Pre-handover Cleaning & Repairs',
      description: 'Complete any necessary cleaning and minor repairs before final inspection.',
      date: addDays(leaseEnd, -3),
      alertDays: 1,
    },
    {
      id: 'moving-out',
      type: 'moving_out',
      title: 'Moving Out Date',
      description: 'Contract expiry/handover day. Return keys, complete inspection, sign handover form.',
      date: leaseEnd,
      alertDays: 1,
    },
    {
      id: 'key-return',
      type: 'key_return',
      title: 'Key Return & Access Cards',
      description: 'Return all keys, access cards, and building passes on handover day.',
      date: leaseEnd,
      alertDays: 1,
    },
  ]

  if (utilities.dewa.enabled) {
    tasks.push({
      id: 'dewa-clearance',
      type: 'clearance_certificate',
      title: 'DEWA Clearance Certificate',
      description:
        'Request 1 week before move-out. Disconnection generates final bill within ~24 working hours; clearance after settlement.',
      date: depositClaimDate('dewa', leaseEnd),
      alertDays: 1,
    })
  }

  if (utilities.districtCooling.enabled) {
    tasks.push({
      id: 'cooling-clearance',
      type: 'district_cooling_clearance',
      title: 'District Cooling Clearance',
      description: 'Request 1–2 weeks before move-out. Some providers need extra notice, check building policy.',
      date: depositClaimDate('cooling', leaseEnd),
      alertDays: 1,
    })
  }

  if (utilities.gas.enabled) {
    tasks.push({
      id: 'gas-clearance',
      type: 'clearance_certificate',
      title: 'Gas Service Clearance',
      description: 'Request gas service clearance certificate for deposit refund.',
      date: depositClaimDate('gas', leaseEnd),
      alertDays: 1,
    })
  }

  if (securityDeposit > 0) {
    tasks.push({
      id: 'deposit-return',
      type: 'deposit_return',
      title: 'Request Deposit Returns',
      description: 'Legally refundable after clearance + inspection. Many landlords take up to 30 days.',
      date: depositClaimDate('landlord', leaseEnd),
      amount: { label: 'Amount to be refunded', value: securityDeposit },
      alertDays: 1,
    })
  }

  return sortByDate(tasks)
}

export function sortByDate(tasks: ImportantTask[]): ImportantTask[] {
  return [...tasks].sort((a, b) => a.date.localeCompare(b.date))
}
