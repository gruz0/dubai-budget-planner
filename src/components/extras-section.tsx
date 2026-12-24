import type { CustomSpendingItem, ExtrasData } from '../lib/budget-calculator'
import { CustomSpendingTable } from './custom-spending-table'
import { FitnessOptionsHelper } from './fitness-options-helper'
import { InfoTip } from './info-tip'
import { MobilePlansHelper } from './mobile-plans-helper'
import { Label } from './ui/label'
import { NumberInput } from './ui/number-input'

interface ExtrasSectionProps {
  data: ExtrasData
  onChange: (data: Partial<ExtrasData>) => void
}

export function ExtrasSection({ data, onChange }: ExtrasSectionProps) {
  return (
    <div className="space-y-6 divide-y">
      <div className="grid grid-cols-1 gap-4 pb-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Label htmlFor="mobile-phone">Mobile Phone (AED/month)</Label>
            <InfoTip label="Mobile plan prices">
              <MobilePlansHelper />
            </InfoTip>
          </div>
          <NumberInput
            id="mobile-phone"
            value={data.mobilePhone}
            onValueChange={(value) => onChange({ mobilePhone: value })}
          />
          <p className="text-muted-foreground text-xs">Typical: AED 100–300</p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Label htmlFor="gym">Gym Membership (AED/month)</Label>
            <InfoTip label="Gym prices">
              <FitnessOptionsHelper />
            </InfoTip>
          </div>
          <NumberInput id="gym" value={data.gym} onValueChange={(value) => onChange({ gym: value })} />
          <p className="text-muted-foreground text-xs">Typical: AED 200–1,000</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="streaming">Streaming (AED/month)</Label>
          <NumberInput
            id="streaming"
            value={data.streaming}
            onValueChange={(value) => onChange({ streaming: value })}
          />
          <p className="text-muted-foreground text-xs">Netflix, OSN, etc.</p>
        </div>
      </div>

      {/* Custom Spending Table */}
      <CustomSpendingTable
        items={data.customSpending}
        onChange={(items: CustomSpendingItem[]) => onChange({ customSpending: items })}
      />
    </div>
  )
}
