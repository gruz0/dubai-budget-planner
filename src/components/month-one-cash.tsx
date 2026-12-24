import { type BudgetResults, FIGURES_CHECKED, type PreferencesData } from '../lib/budget-calculator'
import { formatMoney } from '../lib/format'

export function MonthOneCash({ results, preferences }: { results: BudgetResults; preferences: PreferencesData }) {
  const sponsored = (results.upfront.sponsorPay ?? 0) > 0

  return (
    <div className="bg-card rounded-xl border px-4 py-3 shadow-sm lg:px-6">
      <p className="flex flex-wrap items-baseline justify-between gap-x-2">
        <span className="text-sm font-medium">Cash needed in month one</span>
        <span className="text-xl font-bold tabular-nums">{formatMoney(results.monthOneCash, preferences)}</span>
      </p>
      <p className="text-muted-foreground text-xs">
        Up-front payments plus the first month’s bills{sponsored ? ', without what your sponsor pays' : ''}
      </p>
      <p className="text-muted-foreground mt-1 text-xs">{FIGURES_CHECKED}</p>
    </div>
  )
}
