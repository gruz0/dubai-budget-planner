import { Shield } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import type { BudgetData, BudgetResults, PreferencesData } from '../lib/budget-calculator'
import { formatMoney } from '../lib/format'
import { CollapsibleHeader } from './collapsible-header'
import { Card, CardContent } from './ui/card'
import { Separator } from './ui/separator'

interface RefundableDepositsWidgetProps {
  results: BudgetResults
  budgetData: BudgetData
  preferences: PreferencesData
}

interface RefundableDeposit {
  name: string
  amount: number
  description: string
  enabled: boolean
}

export function RefundableDepositsWidget({ results, budgetData, preferences }: RefundableDepositsWidgetProps) {
  const [expanded, setExpanded] = useState(true)

  const formatCurrency = useCallback((amount: number) => formatMoney(amount, preferences), [preferences])

  // Generate refundable deposits data
  const generateRefundableDeposits = useCallback((): RefundableDeposit[] => {
    const deposits: RefundableDeposit[] = []

    // Apartment Security Deposit
    if (results.upfront.securityDeposit > 0) {
      deposits.push({
        name: 'Apartment Security Deposit',
        amount: results.upfront.securityDeposit,
        description: 'Refundable upon lease termination with proper condition',
        enabled: true,
      })
    }

    // DEWA Security Deposit
    if (results.upfront.dewaDeposit > 0) {
      deposits.push({
        name: 'DEWA Security Deposit',
        amount: results.upfront.dewaDeposit,
        description: 'Refundable when closing DEWA account',
        enabled: budgetData.utilities.dewa.enabled,
      })
    }

    // District Cooling Security Deposit
    if (results.upfront.coolingDeposit > 0) {
      deposits.push({
        name: 'District Cooling Deposit',
        amount: results.upfront.coolingDeposit,
        description: 'Refundable when disconnecting cooling service',
        enabled: budgetData.utilities.districtCooling.enabled,
      })
    }

    // Gas Security Deposit
    if (results.upfront.gasDeposit > 0) {
      deposits.push({
        name: 'Gas Security Deposit',
        amount: results.upfront.gasDeposit,
        description: 'Refundable when disconnecting gas service',
        enabled: budgetData.utilities.gas.enabled,
      })
    }

    return deposits.filter((deposit) => deposit.enabled)
  }, [
    results.upfront.securityDeposit,
    results.upfront.dewaDeposit,
    budgetData.utilities.dewa.enabled,
    results.upfront.coolingDeposit,
    budgetData.utilities.districtCooling.enabled,
    results.upfront.gasDeposit,
    budgetData.utilities.gas.enabled,
  ])

  const refundableDeposits = useMemo(() => generateRefundableDeposits(), [generateRefundableDeposits])

  return (
    <Card className="gap-4 py-4 pb-2 lg:px-2">
      <CollapsibleHeader expanded={expanded} onToggle={() => setExpanded(!expanded)}>
        <Shield className="h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
        Refundable Deposits
      </CollapsibleHeader>
      {expanded && (
        <CardContent className="space-y-4 px-4 pb-2 tabular-nums">
          {refundableDeposits.length > 0 ? (
            <div className="space-y-3">
              {refundableDeposits.map((deposit, index) => (
                <div key={deposit.name} className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <span className="text-sm font-medium">{deposit.name}</span>
                      <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">{deposit.description}</p>
                    </div>
                    <span className="text-sm font-bold text-green-700 dark:text-green-400">
                      {formatCurrency(deposit.amount)}
                    </span>
                  </div>
                  {index < refundableDeposits.length - 1 && <Separator />}
                </div>
              ))}
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold">Total Refundable:</span>
                <span className="text-sm font-bold text-green-700 dark:text-green-400 md:text-base">
                  {formatCurrency(refundableDeposits.reduce((sum, d) => sum + d.amount, 0))}
                </span>
              </div>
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
