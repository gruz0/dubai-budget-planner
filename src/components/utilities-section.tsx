import type { SponsorshipConfig, UtilitiesData } from '../lib/budget-calculator'
import { InfoTip } from './info-tip'
import { SplitButton } from './split-button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Checkbox } from './ui/checkbox'
import { Label } from './ui/label'
import { NumberInput } from './ui/number-input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'

interface UtilitiesSectionProps {
  data: UtilitiesData
  onChange: (data: Partial<UtilitiesData>) => void
  sponsorship?: SponsorshipConfig
  onSponsorshipChange?: (updates: Partial<SponsorshipConfig>) => void
}

// With 5% VAT and after any opening offer. The low end is 5G home wireless (a yearly plan at Virgin),
// the high end 1 Gbps fibre (the monthly plan at Virgin)
const INTERNET_PROVIDERS = {
  du: { min: 240, max: 450, label: 'du (AED 240–450/month)' },
  etisalat: { min: 240, max: 450, label: 'Etisalat (AED 240–450/month)' },
  virgin: { min: 175, max: 265, label: 'Virgin Mobile (AED 175–265/month)' },
} as const

export function UtilitiesSection({ data, onChange, sponsorship, onSponsorshipChange }: UtilitiesSectionProps) {
  return (
    <div className="space-y-4">
      {/* DEWA */}
      <Card className="gap-4 pt-4 pb-2">
        <CardHeader className="px-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="dewa-enabled"
              checked={data.dewa.enabled}
              onCheckedChange={(checked) =>
                onChange({
                  dewa: { ...data.dewa, enabled: !!checked },
                })
              }
            />
            <CardTitle className="text-sm lg:text-base">
              <label htmlFor="dewa-enabled" className="cursor-pointer">
                DEWA
              </label>
            </CardTitle>
            <InfoTip label="About DEWA">
              DEWA is Dubai’s sole provider of electricity and water. All residents must register for DEWA connection to
              activate utilities in their new home.
            </InfoTip>
          </div>
        </CardHeader>
        {data.dewa.enabled && (
          <CardContent className="space-y-4 px-4 pb-2">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <div className="flex items-center gap-1">
                  <Label htmlFor="dewa-deposit">Security Deposit (AED)</Label>
                  <InfoTip label="About the DEWA deposit">Refundable upon moving out</InfoTip>
                </div>
                <NumberInput
                  id="dewa-deposit"
                  value={data.dewa.deposit}
                  onValueChange={(value) =>
                    onChange({
                      dewa: { ...data.dewa, deposit: value },
                    })
                  }
                />
                <p className="text-muted-foreground text-xs">Flat: AED 2,000 | Villa: AED 4,000 (fully refundable)</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="dewa-monthly">Monthly Usage Estimate (AED)</Label>
                <NumberInput
                  id="dewa-monthly"
                  value={data.dewa.monthlyUsage}
                  onValueChange={(value) =>
                    onChange({
                      dewa: {
                        ...data.dewa,
                        monthlyUsage: value,
                      },
                    })
                  }
                />
                <p className="text-muted-foreground text-xs">
                  Typical: studio AED 300–500, 1 bedroom AED 350–850, 2 bedrooms AED 700–1,200, highest in summer.
                  Excludes the housing fee, set under Rent & Cheques.
                </p>
              </div>
            </div>

            {sponsorship?.enabled && onSponsorshipChange && data.dewa.deposit > 0 && (
              <div className="border-info-border bg-info flex flex-col items-center justify-between gap-2 rounded-lg border p-3 md:flex-row">
                <span className="text-sm font-medium">Split DEWA deposit payment?</span>
                <SplitButton
                  amount={data.dewa.deposit}
                  currentRule={sponsorship?.dewaDeposit}
                  onChange={(rule) => {
                    onSponsorshipChange({
                      dewaDeposit: rule,
                    })
                  }}
                  label="DEWA Deposit"
                />
              </div>
            )}
          </CardContent>
        )}
      </Card>

      {/* District Cooling */}
      <Card className="gap-4 pt-4 pb-2">
        <CardHeader className="px-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="cooling-enabled"
              checked={data.districtCooling.enabled}
              onCheckedChange={(checked) =>
                onChange({
                  districtCooling: {
                    ...data.districtCooling,
                    enabled: !!checked,
                  },
                })
              }
            />
            <CardTitle className="text-sm lg:text-base">
              <label htmlFor="cooling-enabled" className="cursor-pointer">
                District Cooling
              </label>
            </CardTitle>
            <InfoTip label="About district cooling">
              District cooling is a centralized AC system used in many modern Dubai developments. Providers include
              Empower, Emicool and AquaCool. Only required if your building uses this system instead of individual AC
              units.
            </InfoTip>
          </div>
        </CardHeader>
        {data.districtCooling.enabled && (
          <CardContent className="space-y-4 px-4 pb-2">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <div className="flex items-center gap-1">
                  <Label htmlFor="cooling-deposit">Security Deposit (AED)</Label>
                  <InfoTip label="About the cooling deposit">Refundable upon moving out, less the final bill</InfoTip>
                </div>
                <NumberInput
                  id="cooling-deposit"
                  value={data.districtCooling.deposit}
                  onValueChange={(value) =>
                    onChange({
                      districtCooling: {
                        ...data.districtCooling,
                        deposit: value,
                      },
                    })
                  }
                />
                <p className="text-muted-foreground text-xs">
                  Emicool and AquaCool ask for 8 months of the capacity charge, about AED 500 per ton
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-1">
                  <Label htmlFor="cooling-activation">Activation Fee (AED)</Label>
                  <InfoTip label="About the cooling activation fee">One-time charge, not refundable</InfoTip>
                </div>
                <NumberInput
                  id="cooling-activation"
                  value={data.districtCooling.activationFee}
                  onValueChange={(value) =>
                    onChange({
                      districtCooling: {
                        ...data.districtCooling,
                        activationFee: value,
                      },
                    })
                  }
                />
                <p className="text-muted-foreground text-xs">
                  AED 200 + VAT at Emicool and AquaCool. Ask your provider, as others may differ
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="cooling-monthly">Monthly Amount (AED)</Label>
                <NumberInput
                  id="cooling-monthly"
                  value={data.districtCooling.monthlyAmount}
                  onValueChange={(value) =>
                    onChange({
                      districtCooling: {
                        ...data.districtCooling,
                        monthlyAmount: value,
                      },
                    })
                  }
                />
                <p className="text-muted-foreground text-xs">
                  Based on usage + demand charges (AED 750/RT annually + consumption)
                </p>
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Internet */}
      <Card className="gap-4 pt-4 pb-2">
        <CardHeader className="px-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="internet-enabled"
              checked={data.internet.enabled}
              onCheckedChange={(checked) =>
                onChange({
                  internet: { ...data.internet, enabled: !!checked },
                })
              }
            />
            <CardTitle className="text-sm lg:text-base">
              <label htmlFor="internet-enabled" className="cursor-pointer">
                Home Internet
              </label>
            </CardTitle>
          </div>
        </CardHeader>
        {data.internet.enabled && (
          <CardContent className="space-y-4 px-4 pb-2">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="internet-provider">Provider</Label>
                <Select
                  value={data.internet.provider}
                  onValueChange={(value) => {
                    const updates: Partial<UtilitiesData['internet']> = {
                      provider: value,
                    }

                    // Set to expensive range when a specific provider is chosen
                    if (value in INTERNET_PROVIDERS) {
                      const providerKey = value as keyof typeof INTERNET_PROVIDERS
                      updates.monthlyAmount = INTERNET_PROVIDERS[providerKey].max
                    }

                    onChange({
                      internet: { ...data.internet, ...updates },
                    })
                  }}
                >
                  <SelectTrigger id="internet-provider">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="du">{INTERNET_PROVIDERS.du.label}</SelectItem>
                    <SelectItem value="etisalat">{INTERNET_PROVIDERS.etisalat.label}</SelectItem>
                    <SelectItem value="virgin">{INTERNET_PROVIDERS.virgin.label}</SelectItem>
                    <SelectItem value="custom">Custom amount</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="internet-monthly">Monthly Amount (AED)</Label>
                <NumberInput
                  id="internet-monthly"
                  value={data.internet.monthlyAmount}
                  onValueChange={(value) =>
                    onChange({
                      internet: {
                        ...data.internet,
                        monthlyAmount: value,
                      },
                    })
                  }
                />
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Gas */}
      <Card className="gap-4 pt-4 pb-2">
        <CardHeader className="px-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="gas-enabled"
              checked={data.gas.enabled}
              onCheckedChange={(checked) =>
                onChange({
                  gas: { ...data.gas, enabled: !!checked },
                })
              }
            />
            <CardTitle className="text-sm lg:text-base">
              <label htmlFor="gas-enabled" className="cursor-pointer">
                Gas (Cooking)
              </label>
            </CardTitle>
            <InfoTip label="About gas connections">
              Central gas supply (South Energy) or individual gas cylinders. Many apartments include gas in rent or use
              electric cooking only.
            </InfoTip>
          </div>
        </CardHeader>
        {data.gas.enabled && (
          <CardContent className="space-y-4 px-4 pb-2">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <div className="flex items-center gap-1">
                  <Label htmlFor="gas-deposit">Security Deposit (AED)</Label>
                  <InfoTip label="About the gas deposit">Refundable upon moving out</InfoTip>
                </div>
                <NumberInput
                  id="gas-deposit"
                  value={data.gas.deposit}
                  onValueChange={(value) =>
                    onChange({
                      gas: { ...data.gas, deposit: value },
                    })
                  }
                />
                <p className="text-muted-foreground text-xs">
                  Central gas: AED 750 (refundable) + AED 350 connection fee
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="gas-monthly">Monthly Amount (AED)</Label>
                <NumberInput
                  id="gas-monthly"
                  value={data.gas.monthlyAmount}
                  onValueChange={(value) =>
                    onChange({
                      gas: {
                        ...data.gas,
                        monthlyAmount: value,
                      },
                    })
                  }
                />
                <p className="text-muted-foreground text-xs">Usage charges + AED 20/month fixed service charge</p>
              </div>
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  )
}
