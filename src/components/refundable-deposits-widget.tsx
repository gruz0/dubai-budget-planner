import { Shield } from 'lucide-react'
import { useState } from 'react'
import type { BudgetResults, PreferencesData } from '../lib/budget-calculator'
import { formatMoney } from '../lib/format'
import { getRefundableDeposits } from '../lib/refundable-deposits'
import { formatDate } from '../lib/utils'
import { CollapsibleHeader } from './collapsible-header'
import { Card, CardContent } from './ui/card'
import { Separator } from './ui/separator'

interface RefundableDepositsWidgetProps {
  results: BudgetResults
  preferences: PreferencesData
  rentStartDate: string
}

export function RefundableDepositsWidget({ results, preferences, rentStartDate }: RefundableDepositsWidgetProps) {
  const [expanded, setExpanded] = useState(true)
  const deposits = getRefundableDeposits(results.upfront, rentStartDate)

  return (
    <Card className="gap-4 py-4 pb-2 lg:px-2">
      <CollapsibleHeader expanded={expanded} onToggle={() => setExpanded(!expanded)}>
        <Shield className="h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
        Refundable Deposits
      </CollapsibleHeader>
      {expanded && (
        <CardContent className="space-y-4 px-4 pb-2 tabular-nums">
          {deposits.length > 0 ? (
            <div className="space-y-3">
              {deposits.map((deposit) => (
                <div key={deposit.id} className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <span className="text-sm font-medium">{deposit.name}</span>
                      <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">{deposit.description}</p>
                    </div>
                    <span className="shrink-0 text-sm font-bold whitespace-nowrap text-green-700 dark:text-green-400">
                      {formatMoney(deposit.amount, preferences)}
                    </span>
                  </div>
                  <details className="text-xs">
                    <summary className="cursor-pointer rounded-sm py-1 font-medium">
                      How to claim it
                      {deposit.claimFrom && `, from ${formatDate(deposit.claimFrom)}`}
                    </summary>
                    <ol className="mt-1 list-decimal space-y-1 pl-5 text-gray-600 dark:text-gray-400">
                      {deposit.steps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                  </details>
                  <Separator />
                </div>
              ))}
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold">Total Refundable:</span>
                <span className="text-sm font-bold text-green-700 dark:text-green-400 md:text-base">
                  {formatMoney(
                    deposits.reduce((sum, { amount }) => sum + amount, 0),
                    preferences,
                  )}
                </span>
              </div>
              {rentStartDate && (
                <p className="text-xs text-gray-600 dark:text-gray-400">Dates assume a one-year lease.</p>
              )}
            </div>
          ) : (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              No refundable deposits yet. Add a security deposit, or turn on DEWA under Utilities & Services.
            </p>
          )}
        </CardContent>
      )}
    </Card>
  )
}
