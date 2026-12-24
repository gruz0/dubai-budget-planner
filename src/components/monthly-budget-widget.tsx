import { Calendar } from 'lucide-react'
import { useState } from 'react'
import {
  type BudgetData,
  type BudgetResults,
  getSavingsLevel,
  HIGH_RENT_SHARE,
  type PreferencesData,
  type SavingsLevel,
} from '../lib/budget-calculator'
import { formatMoney } from '../lib/format'
import { CollapsibleHeader } from './collapsible-header'
import { Card, CardContent } from './ui/card'
import { Separator } from './ui/separator'

interface MonthlyBudgetWidgetProps {
  budgetData: BudgetData
  results: BudgetResults
  preferences: PreferencesData
}

const SAVINGS_LEVELS: Record<SavingsLevel, { note: string; color: string }> = {
  negative: { note: 'Expenses are higher than income', color: 'text-red-700 dark:text-red-400' },
  low: { note: 'Low: under 10% of income', color: 'text-red-700 dark:text-red-400' },
  moderate: { note: 'Moderate: 10–20% of income', color: 'text-foreground' },
  good: { note: 'Good: 20% of income or more', color: 'text-green-700 dark:text-green-400' },
}

export function MonthlyBudgetWidget({ budgetData, results, preferences }: MonthlyBudgetWidgetProps) {
  const [expanded, setExpanded] = useState(true)

  const formatCurrency = (amountInAED: number) => formatMoney(amountInAED, preferences)

  // Helper function to check if value should be shown (filters empty values)
  const shouldShowValue = (value: number): boolean => {
    return !preferences.ignoreEmptyValues || value > 0
  }

  const monthlyIncomeAED = Math.round(
    budgetData.income.currency === 'USD'
      ? budgetData.income.monthlyAmount * budgetData.income.exchangeRate
      : budgetData.income.monthlyAmount,
  )

  const savingsLevel = getSavingsLevel(results.savings)
  const savings = SAVINGS_LEVELS[savingsLevel]

  return (
    <Card className="gap-4 py-4 pb-2 lg:px-2">
      <CollapsibleHeader expanded={expanded} onToggle={() => setExpanded(!expanded)}>
        <Calendar className="h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
        Monthly Budget
      </CollapsibleHeader>
      {expanded && (
        <CardContent className="space-y-3 px-4 pb-2 text-sm tabular-nums">
          <div className="space-y-1.5">
            <div className="flex justify-between font-bold">
              <span>Monthly income:</span>
              <span className="text-green-700 dark:text-green-400">{formatCurrency(monthlyIncomeAED)}</span>
            </div>

            <div className="flex justify-between font-bold">
              <span>Monthly expenses:</span>
              <span className="text-red-700 dark:text-red-400">{formatCurrency(results.monthly.total)}</span>
            </div>

            {(results.monthly.sponsorPay ?? 0) > 0 && (
              // Savings are counted on your share only, so show what the sponsor takes off the expenses
              <div className="flex justify-between gap-2">
                <span>Paid by sponsor:</span>
                <span className="shrink-0 font-medium whitespace-nowrap">
                  {formatCurrency(results.monthly.sponsorPay ?? 0)}
                </span>
              </div>
            )}

            {monthlyIncomeAED === 0 && (
              <p className="text-muted-foreground text-xs">Enter an income to see what is left each month</p>
            )}
            {monthlyIncomeAED > 0 && (
              <>
                <div className="flex justify-between gap-2">
                  <span>Monthly savings:</span>
                  <span className={`font-medium ${savings.color}`}>
                    {formatCurrency(results.savings.monthlyAmount)}
                  </span>
                </div>
                <div>
                  <div className="flex justify-between gap-2">
                    <span>Savings rate:</span>
                    <span className={`font-medium ${savings.color}`}>{results.savings.savingsRate.toFixed(1)}%</span>
                  </div>
                  <p className="text-muted-foreground text-xs">{savings.note}</p>
                </div>
                {results.rentShare !== null && (
                  <div>
                    <div className="flex justify-between gap-2">
                      <span>Rent share of income:</span>
                      <span className="font-medium">{results.rentShare.toFixed(1)}%</span>
                    </div>
                    {results.rentShare > HIGH_RENT_SHARE && (
                      <p className="text-muted-foreground text-xs">
                        High: above {HIGH_RENT_SHARE}% of income, as a rule of thumb
                      </p>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
          <Separator />
          <div className="space-y-1.5">
            <div className="flex justify-between gap-2">
              <span>Monthly rent</span>
              <span className="shrink-0 font-medium whitespace-nowrap">{formatCurrency(results.monthly.rent)}</span>
            </div>
            {shouldShowValue(results.monthly.housingFee) && (
              <div className="flex justify-between gap-2">
                <span>Housing fee (5% of rent)</span>
                <span className="shrink-0 font-medium whitespace-nowrap">
                  {formatCurrency(results.monthly.housingFee)}
                </span>
              </div>
            )}
            {shouldShowValue(results.monthly.utilities) && (
              <div className="flex justify-between gap-2">
                <span>Utilities & services</span>
                <span className="shrink-0 font-medium whitespace-nowrap">
                  {formatCurrency(results.monthly.utilities)}
                </span>
              </div>
            )}
            {shouldShowValue(results.monthly.transport) && (
              <div className="flex justify-between gap-2">
                <span>Transport</span>
                <span className="shrink-0 font-medium whitespace-nowrap">
                  {formatCurrency(results.monthly.transport)}
                </span>
              </div>
            )}
            {shouldShowValue(results.monthly.food) && (
              <div className="flex justify-between gap-2">
                <span>Food & groceries</span>
                <span className="shrink-0 font-medium whitespace-nowrap">{formatCurrency(results.monthly.food)}</span>
              </div>
            )}
            {shouldShowValue(results.monthly.schooling) && (
              <div className="flex justify-between gap-2">
                <span>Schooling</span>
                <span className="shrink-0 font-medium whitespace-nowrap">
                  {formatCurrency(results.monthly.schooling)}
                </span>
              </div>
            )}
            {shouldShowValue(results.monthly.extras) && (
              <div className="flex justify-between gap-2">
                <span>Extra expenses</span>
                <span className="shrink-0 font-medium whitespace-nowrap">{formatCurrency(results.monthly.extras)}</span>
              </div>
            )}
          </div>
        </CardContent>
      )}
    </Card>
  )
}
