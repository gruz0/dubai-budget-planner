import { Split, X } from 'lucide-react'
import { useState } from 'react'
import type { SplitRule } from '../lib/budget-calculator'
import { formatNumber } from '../lib/format'
import { Button } from './ui/button'
import { Label } from './ui/label'
import { NumberInput } from './ui/number-input'
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover'
import { RadioGroup, RadioGroupItem } from './ui/radio-group'
import { Slider } from './ui/slider'

interface SplitButtonProps {
  amount: number
  currentRule?: SplitRule
  onChange: (rule: SplitRule | undefined) => void
  label?: string
  currency?: string
}

type SplitMode = 'you' | 'sponsor' | 'split'

function getSplitMode(rule?: SplitRule): SplitMode {
  if (!rule) return 'you'
  return rule.type === 'percentage' && rule.value === 100 ? 'sponsor' : 'split'
}

export function SplitButton({ amount, currentRule, onChange, label = 'expense', currency = 'AED' }: SplitButtonProps) {
  const [open, setOpen] = useState(false)
  const [splitMode, setSplitMode] = useState<SplitMode>('you')
  const [splitType, setSplitType] = useState<SplitRule['type']>('percentage')
  const [splitValue, setSplitValue] = useState(50)

  // Every opening starts from the rule in use, so a choice that was never applied is not shown as one
  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      setSplitMode(getSplitMode(currentRule))
      setSplitType(currentRule?.type ?? 'percentage')
      setSplitValue(currentRule?.value ?? 50)
    }
    setOpen(nextOpen)
  }

  function getSplitLabel() {
    if (!currentRule || currentRule.value === 0) return 'You pay 100%'
    if (currentRule.type === 'percentage') return `Sponsor pays ${currentRule.value}%`
    return `Sponsor pays ${currency} ${formatNumber(Math.min(currentRule.value, amount))}`
  }

  function handleApply() {
    if (splitMode === 'you') {
      onChange(undefined)
    } else if (splitMode === 'sponsor') {
      onChange({ type: 'percentage', value: 100 })
    } else {
      onChange({ type: splitType, value: splitValue })
    }
    setOpen(false)
  }

  function handleClear() {
    onChange(undefined)
    setOpen(false)
  }

  function getPreviewAmounts() {
    if (splitMode === 'you') {
      return { youPay: amount, sponsorPay: 0 }
    }
    if (splitMode === 'sponsor') {
      return { youPay: 0, sponsorPay: amount }
    }

    let sponsorPay = 0
    if (splitType === 'percentage') {
      sponsorPay = Math.round((amount * splitValue) / 100)
    } else {
      sponsorPay = Math.min(splitValue, amount)
    }

    return { youPay: amount - sponsorPay, sponsorPay }
  }

  const preview = getPreviewAmounts()

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant={currentRule ? 'secondary' : 'default'}
          size="sm"
          aria-label={`${getSplitLabel()}, split ${label}`}
          className="cursor-pointer text-xs"
        >
          <Split className="mr-1 h-3 w-3" aria-hidden="true" />
          {getSplitLabel()}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end" aria-label={`Split ${label}`}>
        <div className="space-y-4">
          <div className="space-y-2">
            <h3 className="leading-none font-medium">Split {label}</h3>
            <p className="text-muted-foreground text-sm">
              Total: {currency} {formatNumber(amount)}
            </p>
          </div>

          <RadioGroup
            aria-label="Who pays"
            value={splitMode}
            onValueChange={(value) => setSplitMode(value as typeof splitMode)}
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="you" id="you" />
              <Label htmlFor="you" className="cursor-pointer">
                You pay all
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="sponsor" id="sponsor" />
              <Label htmlFor="sponsor" className="cursor-pointer">
                Sponsor pays all
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="split" id="split" />
              <Label htmlFor="split" className="cursor-pointer">
                Split between us
              </Label>
            </div>
          </RadioGroup>

          {splitMode === 'split' && (
            <div className="space-y-3">
              <RadioGroup
                aria-label="Split by"
                value={splitType}
                onValueChange={(value) => setSplitType(value as typeof splitType)}
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="percentage" id="percentage" />
                  <Label htmlFor="percentage" className="cursor-pointer">
                    Percentage
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="fixed" id="fixed" />
                  <Label htmlFor="fixed" className="cursor-pointer">
                    Fixed amount
                  </Label>
                </div>
              </RadioGroup>

              {splitType === 'percentage' ? (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Sponsor pays {splitValue}%</p>
                  <Slider
                    thumbLabel="Sponsor share in percent"
                    value={[splitValue]}
                    onValueChange={(values) => setSplitValue(values[0])}
                    min={0}
                    max={100}
                    step={5}
                    className="w-full"
                  />
                  <div className="text-muted-foreground flex justify-between text-xs">
                    <span>0%</span>
                    <span>50%</span>
                    <span>100%</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <Label htmlFor="split-fixed-amount">Sponsor pays (in {currency})</Label>
                  <NumberInput id="split-fixed-amount" value={splitValue} onValueChange={setSplitValue} max={amount} />
                </div>
              )}
            </div>
          )}

          <div className="border-t pt-3">
            <div className="mb-2 text-sm font-medium">Preview:</div>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">You pay:</span>
                <span className="font-medium">
                  {currency} {formatNumber(preview.youPay)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Sponsor pays:</span>
                <span className="font-medium">
                  {currency} {formatNumber(preview.sponsorPay)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-between gap-2">
            <Button variant="outline" size="sm" onClick={handleClear}>
              <X className="mr-1 h-3 w-3" aria-hidden="true" />
              Clear
            </Button>
            <Button size="sm" onClick={handleApply}>
              Apply
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
