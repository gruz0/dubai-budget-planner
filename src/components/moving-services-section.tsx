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
            <li>Studio: AED 700–1,200</li>
            <li>1BR: AED 900–1,800</li>
            <li>2BR: AED 1,500–2,800</li>
            <li>3BR or villa: AED 3,000–7,000</li>
            <li>4BR villa: AED 4,500–8,000</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
