import { ChevronRight } from 'lucide-react'
import { useCallback, useMemo } from 'react'
import type { BudgetData, BudgetResults } from '../lib/budget-calculator'
import { formatMoney } from '../lib/format'
import { monthLabel } from '../lib/utils'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table'

interface YearlyCalendarProps {
  budgetData: BudgetData
  results: BudgetResults
  rentStartDate: string
}

type ExpenseKey = Exclude<keyof MonthlyExpense, 'month' | 'monthIndex' | 'isBigPaymentMonth'>

interface MonthlyExpense {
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

export function YearlyCalendar({ budgetData, results, rentStartDate }: YearlyCalendarProps) {
  const formatCurrency = useCallback(
    (amount: number) => formatMoney(amount, budgetData.preferences),
    [budgetData.preferences],
  )

  // Generate 12 months starting from rent start date
  const generateYearlyExpenses = useCallback((): MonthlyExpense[] => {
    if (!rentStartDate) return []

    const months: MonthlyExpense[] = []

    for (let i = 0; i < 12; i++) {
      // Calculate rent cheque for this month
      const chequeAmount = budgetData.rent.annualRent / budgetData.rent.numberOfCheques
      const isRentChequeMonth = i % (12 / budgetData.rent.numberOfCheques) === 0

      // One-time expenses in first month
      const oneTimeExpenses =
        i === 0
          ? results.upfront.brokerFee +
            results.upfront.securityDeposit +
            results.upfront.dewaDeposit +
            results.upfront.dewaConnection +
            results.upfront.coolingDeposit +
            results.upfront.coolingActivation +
            results.upfront.gasDeposit +
            results.upfront.ejari +
            results.upfront.appliances +
            results.upfront.movingServices +
            results.upfront.relocationServices
          : 0

      const monthlyExpense: MonthlyExpense = {
        month: monthLabel(rentStartDate, i),
        monthIndex: i,
        rentCheque: isRentChequeMonth ? chequeAmount : 0,
        housingFee: results.monthly.housingFee,
        dewa: budgetData.utilities.dewa.enabled ? budgetData.utilities.dewa.monthlyUsage : 0,
        districtCooling: budgetData.utilities.districtCooling.enabled
          ? budgetData.utilities.districtCooling.monthlyAmount
          : 0,
        internet: budgetData.utilities.internet.enabled ? budgetData.utilities.internet.monthlyAmount : 0,
        gas: budgetData.utilities.gas.enabled ? budgetData.utilities.gas.monthlyAmount : 0,
        transport: results.monthly.transport,
        food: results.monthly.food,
        schooling: results.monthly.schooling,
        extras: results.monthly.extras,
        oneTimeExpenses,
        total: 0,
        isBigPaymentMonth: false,
      }

      // Calculate total
      monthlyExpense.total =
        monthlyExpense.rentCheque +
        monthlyExpense.housingFee +
        monthlyExpense.dewa +
        monthlyExpense.districtCooling +
        monthlyExpense.internet +
        monthlyExpense.gas +
        monthlyExpense.transport +
        monthlyExpense.food +
        monthlyExpense.schooling +
        monthlyExpense.extras +
        monthlyExpense.oneTimeExpenses

      months.push(monthlyExpense)
    }

    // Mark big payment months (those significantly above average)
    const averageMonthly = months.reduce((sum, m) => sum + m.total, 0) / 12
    const threshold = averageMonthly * 1.5

    months.forEach((month) => {
      month.isBigPaymentMonth = month.total > threshold
    })

    return months
  }, [
    rentStartDate,
    budgetData.rent.annualRent,
    budgetData.rent.numberOfCheques,
    results.upfront.brokerFee,
    results.upfront.securityDeposit,
    results.upfront.dewaDeposit,
    results.upfront.dewaConnection,
    results.upfront.coolingDeposit,
    results.upfront.coolingActivation,
    results.upfront.gasDeposit,
    results.upfront.ejari,
    results.upfront.appliances,
    results.upfront.movingServices,
    results.upfront.relocationServices,
    budgetData.utilities.dewa.enabled,
    budgetData.utilities.dewa.monthlyUsage,
    budgetData.utilities.districtCooling.enabled,
    budgetData.utilities.districtCooling.monthlyAmount,
    budgetData.utilities.internet.enabled,
    budgetData.utilities.internet.monthlyAmount,
    budgetData.utilities.gas.enabled,
    budgetData.utilities.gas.monthlyAmount,
    results.monthly.housingFee,
    results.monthly.transport,
    results.monthly.food,
    results.monthly.schooling,
    results.monthly.extras,
  ])

  const yearlyExpenses = useMemo(() => generateYearlyExpenses(), [generateYearlyExpenses])

  const yearTotal = (key: ExpenseKey) => yearlyExpenses.reduce((sum, m) => sum + m[key], 0)

  const rows: { key: ExpenseKey; label: string; shown: boolean; className?: string }[] = [
    {
      key: 'rentCheque',
      label: 'Rent cheques',
      shown: true,
      className: 'font-medium text-blue-700 dark:text-blue-400',
    },
    { key: 'housingFee', label: 'Housing fee', shown: results.monthly.housingFee > 0 },
    { key: 'dewa', label: 'DEWA', shown: budgetData.utilities.dewa.enabled },
    { key: 'districtCooling', label: 'District cooling', shown: budgetData.utilities.districtCooling.enabled },
    { key: 'internet', label: 'Internet', shown: budgetData.utilities.internet.enabled },
    { key: 'gas', label: 'Gas', shown: budgetData.utilities.gas.enabled },
    { key: 'transport', label: 'Transport', shown: results.monthly.transport > 0 },
    { key: 'food', label: 'Food & groceries', shown: results.monthly.food > 0 },
    { key: 'schooling', label: 'Schooling', shown: results.monthly.schooling > 0 },
    { key: 'extras', label: 'Extra expenses', shown: results.monthly.extras > 0 },
    {
      key: 'oneTimeExpenses',
      label: 'One-time expenses',
      shown: true,
      className: 'font-medium text-orange-700 dark:text-orange-400',
    },
  ]
  const shownRows = rows.filter((row) => row.shown)

  const cell = (amount: number, className?: string) =>
    amount > 0 ? <span className={className}>{formatCurrency(amount)}</span> : '—'

  // Red alone would not tell a big month apart, so it also gets a mark
  const total = (month: MonthlyExpense) => (
    <span className={month.isBigPaymentMonth ? 'font-bold text-red-700 dark:text-red-400' : 'font-bold'}>
      {month.isBigPaymentMonth && (
        <>
          <span aria-hidden="true">▲ </span>
          <span className="sr-only">Big payment month: </span>
        </>
      )}
      {formatCurrency(month.total)}
    </span>
  )

  if (yearlyExpenses.length === 0) {
    return <p className="text-muted-foreground text-sm">Set a rent start date to see the calendar.</p>
  }

  return (
    <div className="space-y-3 tabular-nums">
      {/* Phones get one row per month instead of a table that scrolls sideways */}
      <div className="divide-y rounded-lg border text-sm md:hidden">
        {yearlyExpenses.map((month) => (
          <details key={month.monthIndex} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 p-3 [&::-webkit-details-marker]:hidden">
              <span className="flex items-center gap-1 font-medium">
                <ChevronRight
                  className="text-muted-foreground h-4 w-4 group-open:rotate-90 motion-safe:transition-transform"
                  aria-hidden="true"
                />
                {month.month}
              </span>
              {total(month)}
            </summary>
            <dl className="space-y-1 px-3 pb-3 pl-8">
              {shownRows
                .filter((row) => month[row.key] > 0)
                .map((row) => (
                  <div key={row.key} className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">{row.label}</dt>
                    <dd>{cell(month[row.key], row.className)}</dd>
                  </div>
                ))}
            </dl>
          </details>
        ))}
        <div className="flex justify-between gap-2 p-3 font-bold">
          <span>Year total</span>
          <span>{formatCurrency(yearTotal('total'))}</span>
        </div>
      </div>

      <div className="hidden md:block">
        <Table regionLabel="Yearly calendar table" className="[&_td]:px-1.5 [&_th]:px-1.5">
          <TableHeader>
            <TableRow>
              <TableHead className="bg-background sticky left-0 min-w-36">Expense category</TableHead>
              {yearlyExpenses.map((month) => (
                <TableHead key={month.monthIndex} className="min-w-20 text-right whitespace-nowrap">
                  <span className="text-sm font-medium">{month.month}</span>
                </TableHead>
              ))}
              <TableHead className="bg-background sticky right-0 min-w-28 text-right">
                <span className="text-sm font-bold">Year total</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shownRows.map((row) => (
              <TableRow key={row.key}>
                <th scope="row" className="bg-background sticky left-0 p-2 text-left font-normal">
                  {row.label}
                </th>
                {yearlyExpenses.map((month) => (
                  <TableCell key={month.monthIndex} className="text-right text-nowrap">
                    {cell(month[row.key], row.className)}
                  </TableCell>
                ))}
                <TableCell className="bg-background sticky right-0 text-right font-semibold text-nowrap">
                  {formatCurrency(yearTotal(row.key))}
                </TableCell>
              </TableRow>
            ))}

            <TableRow className="bg-muted border-t-2">
              <th scope="row" className="bg-muted sticky left-0 p-2 text-left font-medium">
                Monthly total
              </th>
              {yearlyExpenses.map((month) => (
                <TableCell key={month.monthIndex} className="text-right text-nowrap">
                  {total(month)}
                </TableCell>
              ))}
              <TableCell className="bg-muted sticky right-0 text-right font-bold text-nowrap">
                {formatCurrency(yearTotal('total'))}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>

      {yearlyExpenses.some((month) => month.isBigPaymentMonth) && (
        <p className="text-muted-foreground text-xs">▲ A month that costs more than 1.5× the monthly average.</p>
      )}
    </div>
  )
}
