import type { IncomeData } from '../lib/budget-calculator'
import { Card } from './ui/card'
import { Label } from './ui/label'
import { NumberInput } from './ui/number-input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'

interface IncomeSectionProps {
  data: IncomeData
  onChange: (data: Partial<IncomeData>) => void
}

export function IncomeSection({ data, onChange }: IncomeSectionProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="monthly-income">Monthly Total Salary</Label>
          <NumberInput
            id="monthly-income"
            value={data.monthlyAmount}
            onValueChange={(value) => onChange({ monthlyAmount: value })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="currency">Currency</Label>
          <Select value={data.currency} onValueChange={(value) => onChange({ currency: value as 'AED' | 'USD' })}>
            <SelectTrigger id="currency">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="AED">AED (Dirhams)</SelectItem>
              <SelectItem value="USD">USD (Dollars)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {data.currency === 'USD' && (
        <Card className="border-info-border bg-info p-4">
          <div className="space-y-2">
            <Label htmlFor="exchange-rate">USD to AED Exchange Rate</Label>
            <NumberInput
              id="exchange-rate"
              step="0.01"
              value={data.exchangeRate}
              onValueChange={(value) => onChange({ exchangeRate: value })}
            />
            <p className="text-info-foreground text-sm">
              Current rate is approximately 3.67. This affects all calculations as they are done in AED.
            </p>
          </div>
        </Card>
      )}

      <div className="text-muted-foreground text-sm">
        <p>
          💡 <strong>Tip:</strong> Use your total gross monthly salary including allowances. Most calculations in Dubai
          are done in AED.
        </p>
      </div>
    </div>
  )
}
