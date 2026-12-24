import { type BudgetData, calculateHousingFee, type RentData, type SponsorshipConfig } from '../lib/budget-calculator'
import { formatNumber } from '../lib/format'
import { ChequeComparison } from './cheque-comparison'
import { InfoTip } from './info-tip'
import { SplitButton } from './split-button'
import { Checkbox } from './ui/checkbox'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { NumberInput } from './ui/number-input'
import { RadioGroup, RadioGroupItem } from './ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'

interface RentSectionProps {
  data: RentData
  /** The whole budget, because the cheque comparison shows its totals */
  budgetData: BudgetData
  onChange: (data: Partial<RentData>) => void
  sponsorship?: SponsorshipConfig
  onSponsorshipChange?: (updates: Partial<SponsorshipConfig>) => void
}

export function RentSection({ data, budgetData, onChange, sponsorship, onSponsorshipChange }: RentSectionProps) {
  const securityDepositAmount = Math.round(
    data.securityDeposit.type === 'percentage'
      ? data.annualRent * (data.securityDeposit.value / 100)
      : data.securityDeposit.value,
  )

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="annual-rent">Annual Rent (AED)</Label>
          <NumberInput
            id="annual-rent"
            value={data.annualRent}
            onValueChange={(value) => onChange({ annualRent: value })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="rent-start-date">Rent Start Date</Label>
          <Input
            id="rent-start-date"
            type="date"
            placeholder="2026-01-01"
            value={data.rentStartDate || ''}
            onChange={(e) => onChange({ rentStartDate: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="cheques">Number of Cheques</Label>
          <Select
            value={data.numberOfCheques.toString()}
            onValueChange={(value) => onChange({ numberOfCheques: Number(value) })}
          >
            <SelectTrigger id="cheques">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1 cheque (full year)</SelectItem>
              <SelectItem value="2">2 cheques (6 months each)</SelectItem>
              <SelectItem value="3">3 cheques (4 months each)</SelectItem>
              <SelectItem value="4">4 cheques (3 months each)</SelectItem>
              <SelectItem value="6">6 cheques (2 months each)</SelectItem>
              <SelectItem value="12">12 cheques (monthly)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {sponsorship?.enabled && onSponsorshipChange && (
        <div className="border-info-border bg-info rounded-lg border p-4">
          <div className="space-y-3">
            <Label htmlFor="sponsor-cheques" className="text-sm font-medium">
              Sponsor Covers Cheques (Optional)
            </Label>
            <p className="text-xs">If your employer pays some or all rent cheques, enter how many</p>
            <div className="flex items-center gap-3">
              <NumberInput
                id="sponsor-cheques"
                integer
                max={data.numberOfCheques}
                value={sponsorship.rentChequesFromSponsor ?? 0}
                onValueChange={(value) => onSponsorshipChange({ rentChequesFromSponsor: value })}
                className="w-24"
              />
              <span className="text-sm">out of {data.numberOfCheques} cheques</span>
            </div>
          </div>
        </div>
      )}

      <ChequeComparison budgetData={budgetData} onSelect={(numberOfCheques) => onChange({ numberOfCheques })} />

      <div className="space-y-4">
        <div className="space-y-3">
          <div className="flex items-center gap-1 text-sm font-medium">
            <span id="security-deposit-label">Security Deposit</span>
            <InfoTip label="About the security deposit">
              <p className="mb-2">Refundable upon moving out (typically 5–10% of annual rent).</p>
              <ul className="text-muted-foreground list-disc space-y-1 pl-4">
                <li>Most landlords require cheques in advance</li>
                <li>Used to cover potential damages or unpaid rent</li>
              </ul>
            </InfoTip>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <RadioGroup
              aria-labelledby="security-deposit-label"
              value={data.securityDeposit.type}
              onValueChange={(value: 'percentage' | 'fixed') =>
                onChange({
                  securityDeposit: {
                    ...data.securityDeposit,
                    type: value,
                  },
                })
              }
            >
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="percentage" id="deposit-percentage" />
                  <Label htmlFor="deposit-percentage" className="font-medium">
                    Percentage of annual rent
                  </Label>
                </div>

                {data.securityDeposit.type === 'percentage' && (
                  <div className="ml-6 space-y-2">
                    <Label htmlFor="deposit-percentage-input">Security Deposit (%)</Label>
                    <div className="flex items-center space-x-2">
                      <NumberInput
                        id="deposit-percentage-input"
                        step="0.1"
                        max={100}
                        value={data.securityDeposit.value}
                        onValueChange={(value) =>
                          onChange({
                            securityDeposit: {
                              ...data.securityDeposit,
                              value,
                            },
                          })
                        }
                        className="w-24"
                      />
                      <span className="text-muted-foreground text-sm">%</span>
                      <span className="text-sm font-medium">
                        = AED {formatNumber(data.annualRent * (data.securityDeposit.value / 100) || 0)}
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="fixed" id="deposit-fixed" />
                  <Label htmlFor="deposit-fixed" className="font-medium">
                    Fixed amount
                  </Label>
                </div>

                {data.securityDeposit.type === 'fixed' && (
                  <div className="ml-6 space-y-2">
                    <Label htmlFor="deposit-fixed-input">Security Deposit (AED)</Label>
                    <NumberInput
                      id="deposit-fixed-input"
                      value={data.securityDeposit.value}
                      onValueChange={(value) =>
                        onChange({
                          securityDeposit: {
                            ...data.securityDeposit,
                            value,
                          },
                        })
                      }
                    />
                  </div>
                )}
              </div>
            </RadioGroup>
          </div>

          {sponsorship?.enabled && onSponsorshipChange && securityDepositAmount > 0 && (
            <div className="border-info-border bg-info flex flex-col items-center justify-between gap-2 rounded-lg border p-3 md:flex-row">
              <span className="text-sm font-medium">Split security deposit payment?</span>
              <SplitButton
                amount={securityDepositAmount}
                currentRule={sponsorship?.securityDeposit}
                onChange={(rule) => {
                  onSponsorshipChange({
                    securityDeposit: rule,
                  })
                }}
                label="Security Deposit"
              />
            </div>
          )}
        </div>

        {/*}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="area">Area/Community</Label>
            <Input
              id="area"
              placeholder="Dubai Marina, Downtown, etc."
              value={data.area}
              onChange={(e) => onChange({ area: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="building">Building Name (optional)</Label>
            <Input
              id="building"
              placeholder="Building or complex name"
              value={data.building}
              onChange={(e) => onChange({ building: e.target.value })}
            />
          </div>
        </div>
        */}

        {/*}
        <div className="space-y-2">
          <Label htmlFor="notes">Additional Notes</Label>
          <Textarea
            id="notes"
            placeholder="Any special terms, amenities included, etc."
            className="min-h-[80px]"
          />
        </div>
        */}
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-1">
          <Label htmlFor="ejari">Ejari Registration</Label>
          <InfoTip label="About Ejari">
            <p className="mb-2">
              Every Dubai tenancy contract must be registered with the Dubai Land Department. DEWA asks for it before
              connecting you.
            </p>
            <ul className="text-muted-foreground list-disc space-y-1 pl-4">
              <li>Online: AED 177.75, in the Dubai REST app or on the DLD website.</li>
              <li>Trustee centre: AED 220. In person, with documents.</li>
            </ul>
          </InfoTip>
        </div>
        <Select
          value={data.ejari.type}
          onValueChange={(value) => onChange({ ejari: { type: value as RentData['ejari']['type'] } })}
        >
          <SelectTrigger id="ejari">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="online">Online, Dubai REST app: AED 178</SelectItem>
            <SelectItem value="centres">Trustee centre: AED 220</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Checkbox
            id="housing-fee"
            aria-describedby="housing-fee-amount"
            checked={data.housingFee}
            onCheckedChange={(checked) => onChange({ housingFee: checked === true })}
          />
          <Label htmlFor="housing-fee" className="cursor-pointer">
            Include the housing fee
          </Label>
          <InfoTip label="About the housing fee">
            A Dubai Municipality charge of 5% of the annual rent, spread over twelve DEWA bills. Turn it off if your
            landlord or employer pays the bills.
          </InfoTip>
        </div>
        <p id="housing-fee-amount" className="text-muted-foreground pl-6 text-xs">
          5% of annual rent = AED {formatNumber(calculateHousingFee(data.annualRent))}/month, on your DEWA bill
        </p>
      </div>
    </div>
  )
}
