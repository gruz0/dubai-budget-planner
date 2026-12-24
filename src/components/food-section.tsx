import type { FoodData } from '../lib/budget-calculator'
import { Label } from './ui/label'
import { NumberInput } from './ui/number-input'

interface FoodSectionProps {
  data: FoodData
  onChange: (data: Partial<FoodData>) => void
}

export function FoodSection({ data, onChange }: FoodSectionProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor="food-monthly">Monthly Food & Groceries (AED)</Label>
      <NumberInput
        id="food-monthly"
        aria-describedby="food-monthly-hint"
        value={data.monthlyAmount}
        onValueChange={(value) => onChange({ monthlyAmount: value })}
      />
      <p id="food-monthly-hint" className="text-muted-foreground text-xs">
        Enter what you expect to spend on groceries and eating out
      </p>
    </div>
  )
}
