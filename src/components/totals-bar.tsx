import { ChevronUp } from 'lucide-react'
import type { BudgetData, BudgetResults } from '../lib/budget-calculator'
import { formatMoney } from '../lib/format'
import { MonthOneCash } from './month-one-cash'
import { MonthlyBudgetWidget } from './monthly-budget-widget'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog'
import { UpfrontPaymentsWidget } from './upfront-payments-widget'

// Below the two-column layout the results sit under the whole form; this keeps the totals on screen
export function TotalsBar({ budgetData, results }: { budgetData: BudgetData; results: BudgetResults }) {
  const { preferences } = budgetData
  // Your own part, as in the month-one cash and the cheque comparison
  const upfront = results.upfront.youPay ?? results.upfront.total
  const monthly = results.monthly.youPay ?? results.monthly.total
  const sponsored = upfront < results.upfront.total || monthly < results.monthly.total

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          data-totals-bar
          className="bg-background fixed inset-x-0 bottom-0 z-40 flex cursor-pointer items-center justify-between gap-3 border-t px-4 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] text-left shadow-lg lg:hidden"
        >
          <span className="flex flex-1 flex-wrap justify-between gap-x-4 gap-y-1 tabular-nums">
            <span>
              <span className="text-muted-foreground block text-xs">{sponsored ? 'You pay up-front' : 'Up-front'}</span>
              <span className="font-bold">{formatMoney(upfront, preferences)}</span>
            </span>
            <span>
              <span className="text-muted-foreground block text-xs">{sponsored ? 'You pay monthly' : 'Monthly'}</span>
              <span className="font-bold">{formatMoney(monthly, preferences)}</span>
            </span>
          </span>
          <span className="flex shrink-0 flex-col items-center text-xs font-medium">
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
            Breakdown
          </span>
        </button>
      </DialogTrigger>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>Breakdown</DialogTitle>
        </DialogHeader>
        <MonthOneCash results={results} preferences={preferences} />
        <UpfrontPaymentsWidget
          splitSummaryId="split-summary-dialog"
          results={results}
          preferences={preferences}
          sponsorship={budgetData.sponsorship}
        />
        <MonthlyBudgetWidget budgetData={budgetData} results={results} preferences={preferences} />
      </DialogContent>
    </Dialog>
  )
}
