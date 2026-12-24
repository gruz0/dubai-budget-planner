import { Plus, X } from 'lucide-react'
import { type HouseholdData, NURSERY_MAX_AGE } from '../lib/budget-calculator'
import { MAX_CHILDREN } from '../lib/budget-share'
import { InfoTip } from './info-tip'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Checkbox } from './ui/checkbox'
import { Label } from './ui/label'
import { NumberInput } from './ui/number-input'

interface HouseholdSectionProps {
  data: HouseholdData
  onChange: (data: Partial<HouseholdData>) => void
}

export function HouseholdSection({ data, onChange }: HouseholdSectionProps) {
  function addChild() {
    const newAges = [...data.childrenAges, 5]
    onChange({
      children: data.children + 1,
      childrenAges: newAges,
    })
  }

  function removeChild(index: number) {
    const newAges = data.childrenAges.filter((_, i) => i !== index)
    onChange({
      children: Math.max(0, data.children - 1),
      childrenAges: newAges,
    })
    // The pressed button goes away with its row, and the add button is still disabled at the limit
    document.getElementById(data.children >= MAX_CHILDREN ? 'children' : 'add-child')?.focus()
  }

  function updateChildAge(index: number, age: number) {
    const newAges = [...data.childrenAges]
    newAges[index] = age
    onChange({ childrenAges: newAges })
  }

  function getSchoolCategory(age: number) {
    if (age <= NURSERY_MAX_AGE) return 'Nursery'
    if (age <= 11) return 'Primary'
    if (age <= 17) return 'Secondary'
    return 'Adult'
  }

  function getSchoolCostRange(age: number) {
    if (age <= NURSERY_MAX_AGE) return data.nursery ? 'AED 2,500–5,000/month' : 'Not included'
    if (age <= 11) return 'AED 2,000–4,500/month'
    if (age <= 17) return 'AED 3,000–6,000/month'
    return 'N/A'
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="adults">Number of Adults</Label>
          <NumberInput
            id="adults"
            integer
            min={1}
            value={data.adults}
            onValueChange={(value) => onChange({ adults: value })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="children">Number of Children</Label>
          <div className="flex items-center space-x-2">
            <NumberInput
              id="children"
              integer
              max={MAX_CHILDREN}
              value={data.children}
              onValueChange={(count) => {
                const currentAges = data.childrenAges.slice(0, count)
                while (currentAges.length < count) {
                  currentAges.push(5)
                }
                onChange({ children: count, childrenAges: currentAges })
              }}
              className="flex-1"
            />
            <Button
              id="add-child"
              type="button"
              variant="outline"
              size="sm"
              aria-label="Add a child"
              disabled={data.children >= MAX_CHILDREN}
              onClick={addChild}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>

      {data.children > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-1">
            <span className="text-sm font-medium">Children Ages & School Costs</span>
            <InfoTip label="About school costs">
              <ul className="text-muted-foreground list-disc space-y-1 pl-4">
                <li>Costs vary significantly by school curriculum and location</li>
                <li>Popular curricula: British, American, IB, Indian, Filipino</li>
                <li>Many schools require registration fees and security deposits</li>
                <li>School bus costs are typically separate (AED 300–800/month)</li>
              </ul>
            </InfoTip>
          </div>
          <div className="space-y-3">
            {data.childrenAges.map((age, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: children are identified only by their position
              <div key={index} className="flex items-center space-x-3 rounded-lg border p-3">
                <div className="grid flex-1 grid-cols-1 items-center gap-3 md:grid-cols-3">
                  <div className="space-y-1">
                    <Label htmlFor={`child-age-${index}`} className="text-sm">
                      Age
                    </Label>
                    <NumberInput
                      id={`child-age-${index}`}
                      aria-label={`Age of child ${index + 1}`}
                      integer
                      max={18}
                      value={age}
                      onValueChange={(value) => updateChildAge(index, value)}
                      className="w-20"
                    />
                  </div>

                  <div className="space-y-1">
                    <p className="text-sm font-medium">School Level</p>
                    <Badge variant="secondary">{getSchoolCategory(age)}</Badge>
                  </div>

                  <div className="space-y-1">
                    <p className="text-sm font-medium">Est. School Cost</p>
                    <p className="text-muted-foreground text-sm">{getSchoolCostRange(age)}</p>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label={`Remove child ${index + 1}`}
                  onClick={() => removeChild(index)}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            ))}
          </div>

          {data.childrenAges.some((age) => age <= NURSERY_MAX_AGE) && (
            <div className="flex items-center space-x-2">
              <Checkbox
                id="nursery"
                checked={data.nursery}
                onCheckedChange={(checked) => onChange({ nursery: !!checked })}
              />
              <Label htmlFor="nursery" className="text-sm">
                Include nursery fees for children aged {NURSERY_MAX_AGE} and under
              </Label>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
