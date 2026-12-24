import { CreditCard } from 'lucide-react'
import { useState } from 'react'
import type { BudgetResults, PreferencesData, SponsorshipConfig } from '../lib/budget-calculator'
import { formatMoney } from '../lib/format'
import { CollapsibleHeader } from './collapsible-header'
import { InfoTip } from './info-tip'
import { Card, CardContent } from './ui/card'
import { Checkbox } from './ui/checkbox'
import { Label } from './ui/label'
import { Separator } from './ui/separator'

interface UpfrontPaymentsWidgetProps {
  splitSummaryId: string
  results: BudgetResults
  preferences: PreferencesData
  sponsorship?: SponsorshipConfig
}

export function UpfrontPaymentsWidget({
  splitSummaryId,
  results,
  preferences,
  sponsorship,
}: UpfrontPaymentsWidgetProps) {
  const [expanded, setExpanded] = useState(true)
  const [showSplitSummary, setShowSplitSummary] = useState(false)

  const formatCurrency = (amountInAED: number) => formatMoney(amountInAED, preferences)

  // Helper function to check if value should be shown (filters empty values)
  const shouldShowValue = (value: number): boolean => {
    return !preferences.ignoreEmptyValues || value > 0
  }

  // Calculate split amounts for each expense
  const calculateSplit = (
    amount: number,
    rule?: { type: 'percentage' | 'fixed'; value: number },
  ): { youPay: number; sponsorPay: number } => {
    if (!rule || amount === 0) {
      return { youPay: amount, sponsorPay: 0 }
    }

    let sponsorPay = 0
    if (rule.type === 'percentage') {
      sponsorPay = Math.round((amount * rule.value) / 100)
    } else {
      sponsorPay = Math.min(rule.value, amount)
    }

    return { youPay: amount - sponsorPay, sponsorPay }
  }

  // Calculate rent split based on cheques
  const rentSplit = sponsorship?.rentChequesFromSponsor
    ? {
        youPay: sponsorship.rentChequesFromSponsor > 0 ? 0 : results.upfront.rentFirstCheque,
        sponsorPay: sponsorship.rentChequesFromSponsor > 0 ? results.upfront.rentFirstCheque : 0,
      }
    : { youPay: results.upfront.rentFirstCheque, sponsorPay: 0 }

  const securitySplit = calculateSplit(results.upfront.securityDeposit, sponsorship?.securityDeposit)
  const brokerSplit = calculateSplit(results.upfront.brokerFee, sponsorship?.broker)
  const dewaSplit = calculateSplit(results.upfront.dewaDeposit, sponsorship?.dewaDeposit)
  const relocationSplit = calculateSplit(results.upfront.relocationServices, sponsorship?.relocation)

  const sponsorshipEnabled = sponsorship?.enabled || false
  // Offer the breakdown only when the sponsor actually covers something
  const sponsorCoversSomething = (results.upfront.sponsorPay ?? 0) > 0

  const renderLabel = (label: string, tooltip: string) => (
    <div className="flex items-center gap-1">
      <span>{label}</span>
      <InfoTip label={`About: ${label}`}>{tooltip}</InfoTip>
    </div>
  )

  // Helper to render a line item (either combined or split)
  const renderLineItem = (label: string, amount: number, youPay: number, sponsorPay: number, tooltip: string) => {
    if (!showSplitSummary || !sponsorshipEnabled || sponsorPay === 0) {
      // Show combined view
      return (
        <div key={label} className="flex items-center justify-between gap-2">
          {renderLabel(label, tooltip)}
          <span className="shrink-0 font-medium whitespace-nowrap">{formatCurrency(amount)}</span>
        </div>
      )
    }

    // Show split view
    const items = []
    if (youPay > 0) {
      items.push(
        <div key={`${label}-you`} className="flex items-center justify-between">
          <span className="text-sm">{label} (You)</span>
          <span className="shrink-0 font-medium whitespace-nowrap">{formatCurrency(youPay)}</span>
        </div>,
      )
    }
    if (sponsorPay > 0) {
      items.push(
        <div key={`${label}-sponsor`} className="flex items-center justify-between">
          <span className="text-sm">{label} (Sponsor)</span>
          <span className="shrink-0 font-medium whitespace-nowrap">{formatCurrency(sponsorPay)}</span>
        </div>,
      )
    }
    return items
  }

  return (
    <Card className="gap-4 py-4 pb-2 lg:px-2">
      <CollapsibleHeader expanded={expanded} onToggle={() => setExpanded(!expanded)}>
        <CreditCard className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
        Up-front Payments
      </CollapsibleHeader>
      {expanded && (
        <CardContent className="space-y-3 px-4 pb-2 text-sm tabular-nums">
          {sponsorshipEnabled && sponsorCoversSomething && (
            <div className="border-info-border bg-info mb-3 flex items-center space-x-2 rounded-lg border p-2">
              <Checkbox
                id={splitSummaryId}
                checked={showSplitSummary}
                onCheckedChange={(checked) => setShowSplitSummary(checked as boolean)}
              />
              <Label htmlFor={splitSummaryId} className="cursor-pointer text-sm font-medium">
                Show split breakdown
              </Label>
            </div>
          )}
          <div className="space-y-1.5">
            {renderLineItem(
              'First rent payment',
              results.upfront.rentFirstCheque,
              rentSplit.youPay,
              rentSplit.sponsorPay,
              'The first rent cheque. The fewer cheques you pay in, the larger it is.',
            )}
            {shouldShowValue(results.upfront.securityDeposit) &&
              renderLineItem(
                'Security deposit',
                results.upfront.securityDeposit,
                securitySplit.youPay,
                securitySplit.sponsorPay,
                'Typically 5–10% of annual rent, fully refundable upon moving out',
              )}
            {shouldShowValue(results.upfront.brokerFee) &&
              renderLineItem(
                'Broker commission',
                results.upfront.brokerFee,
                brokerSplit.youPay,
                brokerSplit.sponsorPay,
                'Agent’s fee, typically 5% of annual rent, including 5% VAT on the commission',
              )}
            {shouldShowValue(results.upfront.dewaDeposit) &&
              renderLineItem(
                'DEWA deposit',
                results.upfront.dewaDeposit,
                dewaSplit.youPay,
                dewaSplit.sponsorPay,
                'Refundable Dubai Electricity & Water Authority deposit',
              )}
            {shouldShowValue(results.upfront.dewaConnection) && (
              <div className="flex items-center justify-between gap-2">
                {renderLabel(
                  'DEWA connection',
                  'One-time activation and admin fees, about AED 155 for a flat and AED 330 for a villa. Not refundable.',
                )}
                <span className="shrink-0 font-medium whitespace-nowrap">
                  {formatCurrency(results.upfront.dewaConnection)}
                </span>
              </div>
            )}
            {shouldShowValue(results.upfront.coolingDeposit) && (
              <div className="flex items-center justify-between gap-2">
                {renderLabel('District cooling deposit', 'Refundable deposit held by the cooling provider')}
                <span className="shrink-0 font-medium whitespace-nowrap">
                  {formatCurrency(results.upfront.coolingDeposit)}
                </span>
              </div>
            )}
            {shouldShowValue(results.upfront.coolingActivation) && (
              <div className="flex items-center justify-between gap-2">
                {renderLabel('Cooling activation', 'One-time fee for opening the cooling account. Not refundable.')}
                <span className="shrink-0 font-medium whitespace-nowrap">
                  {formatCurrency(results.upfront.coolingActivation)}
                </span>
              </div>
            )}
            {shouldShowValue(results.upfront.gasDeposit) && (
              <div className="flex items-center justify-between gap-2">
                {renderLabel('Gas deposit', 'Refundable gas deposit. The connection fee (AED 350) is not included.')}
                <span className="shrink-0 font-medium whitespace-nowrap">
                  {formatCurrency(results.upfront.gasDeposit)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between gap-2">
              {renderLabel(
                'Ejari registration',
                'Mandatory tenancy contract registration with Dubai authorities. Online: AED 177.75, trustee centres: AED 220.',
              )}
              <span className="shrink-0 font-medium whitespace-nowrap">{formatCurrency(results.upfront.ejari)}</span>
            </div>
            {shouldShowValue(results.upfront.appliances) && (
              <div className="flex items-center justify-between gap-2">
                {renderLabel('Appliances & furniture', 'Essential appliances and furniture for your new home')}
                <span className="shrink-0 font-medium whitespace-nowrap">
                  {formatCurrency(results.upfront.appliances)}
                </span>
              </div>
            )}
            {shouldShowValue(results.upfront.movingServices) && (
              <div className="flex justify-between">
                <span>Moving services</span>
                <span className="shrink-0 font-medium whitespace-nowrap">
                  {formatCurrency(results.upfront.movingServices)}
                </span>
              </div>
            )}
            {shouldShowValue(results.upfront.relocationServices) &&
              renderLineItem(
                'Relocation services',
                results.upfront.relocationServices,
                relocationSplit.youPay,
                relocationSplit.sponsorPay,
                'Plane tickets, temporary stay, airport transfers, visa & medicals, and pet relocation costs',
              )}
          </div>
          <Separator />
          <div className="space-y-2 text-sm">
            <div className="flex justify-between font-bold">
              <span>Total:</span>
              <span className="text-blue-600 dark:text-blue-400">{formatCurrency(results.upfront.total)}</span>
            </div>
            {sponsorCoversSomething && (
              <>
                <div className="flex justify-between gap-2">
                  <span>Paid by sponsor:</span>
                  <span className="shrink-0 font-medium whitespace-nowrap">
                    {formatCurrency(results.upfront.sponsorPay ?? 0)}
                  </span>
                </div>
                <div className="flex justify-between gap-2 font-bold">
                  <span>You pay:</span>
                  <span className="shrink-0 whitespace-nowrap">{formatCurrency(results.upfront.youPay ?? 0)}</span>
                </div>
              </>
            )}
          </div>
        </CardContent>
      )}
    </Card>
  )
}
