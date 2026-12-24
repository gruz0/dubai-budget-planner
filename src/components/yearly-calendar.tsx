import { ChevronRight } from 'lucide-react'
import { useCallback, useMemo } from 'react'
import type { BudgetData, BudgetResults } from '../lib/budget-calculator'
import { formatMoney } from '../lib/format'
import { getCalendarNotes, getYearlyExpenses, type MonthlyExpense } from '../lib/yearly-calendar'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table'

interface YearlyCalendarProps {
  budgetData: BudgetData
  results: BudgetResults
}

type ExpenseKey = Exclude<keyof MonthlyExpense, 'month' | 'monthIndex' | 'isBigPaymentMonth'>

export function YearlyCalendar({ budgetData, results }: YearlyCalendarProps) {
  const formatCurrency = useCallback(
    (amount: number) => formatMoney(amount, budgetData.preferences),
    [budgetData.preferences],
  )

  const yearlyExpenses = useMemo(() => getYearlyExpenses(budgetData, results), [budgetData, results])

  const notes = getCalendarNotes(yearlyExpenses, results)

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

      {notes.length > 0 && <p className="text-muted-foreground text-xs">{notes.join(' ')}</p>}
    </div>
  )
}
