import type { MovingServicesData } from '../lib/budget-calculator'
import { Label } from './ui/label'
import { NumberInput } from './ui/number-input'

interface MovingServicesSectionProps {
  data: MovingServicesData
  onChange: (data: Partial<MovingServicesData>) => void
}

export function MovingServicesSection({ data, onChange }: MovingServicesSectionProps) {
  return (
    <div className="space-y-4">
      <p className="text-muted-foreground text-sm">
        Set your estimated moving services cost. This includes packers, movers, and any additional moving-related
        services you might need.
      </p>

      <div className="space-y-2">
        <Label htmlFor="moving-amount">Moving Services Cost (AED)</Label>
        <NumberInput
          id="moving-amount"
          aria-describedby="moving-ranges"
          step="100"
          value={data.amount}
          onValueChange={(amount) => onChange({ amount })}
        />
        <div id="moving-ranges" className="text-muted-foreground text-xs">
          <p>Typical ranges, depending on apartment size and distance:</p>
          <ul className="mt-1 list-disc space-y-1 pl-4">
            <li>Studio/1BR: AED 800–1,500</li>
            <li>2–3BR: AED 1,500–2,500</li>
            <li>4BR+: AED 2,500–4,000+</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
