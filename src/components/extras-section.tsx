import { CircleQuestionMark } from 'lucide-react'
import type { CustomSpendingItem, ExtrasData } from '../lib/budget-calculator'
import { CustomSpendingTable } from './custom-spending-table'
import { FitnessOptionsHelper } from './fitness-options-helper'
import { InfoTip } from './info-tip'
import { MobilePlansHelper } from './mobile-plans-helper'
import { Input } from './ui/input'
import { Label } from './ui/label'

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
            <InfoTip label="Mobile plan prices" icon={CircleQuestionMark}>
              <MobilePlansHelper />
            </InfoTip>
          </div>
          <Input
            id="mobile-phone"
            type="number"
            placeholder="150"
            value={data.mobilePhone || ''}
            onChange={(e) => onChange({ mobilePhone: Number(e.target.value) })}
          />
          <p className="text-muted-foreground text-xs">Typical: 100-300 AED</p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Label htmlFor="gym">Gym Membership (AED/month)</Label>
            <InfoTip label="Gym prices" icon={CircleQuestionMark}>
              <FitnessOptionsHelper />
            </InfoTip>
          </div>
          <Input
            id="gym"
            type="number"
            placeholder="300"
            value={data.gym || ''}
            onChange={(e) => onChange({ gym: Number(e.target.value) })}
          />
          <p className="text-muted-foreground text-xs">Range: 200-800 AED</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="streaming">Streaming (AED/month)</Label>
          <Input
            id="streaming"
            type="number"
            placeholder="100"
            value={data.streaming || ''}
            onChange={(e) => onChange({ streaming: Number(e.target.value) })}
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
