import { useState } from 'react'
import type { ApplianceItem, AppliancesData } from '../lib/budget-calculator'
import { formatNumber } from '../lib/format'
import { CollapsibleHeader } from './collapsible-header'
import { Card, CardContent } from './ui/card'
import { Checkbox } from './ui/checkbox'
import { Input } from './ui/input'
import { Label } from './ui/label'

interface AppliancesSectionProps {
  data: AppliancesData
  onChange: (data: Partial<AppliancesData>) => void
}

const CATEGORY_LABELS = {
  kitchen: 'Kitchen',
  laundry: 'Laundry',
  bedroom: 'Bedroom',
  living: 'Living Room',
  other: 'Other',
}

export function AppliancesSection({ data, onChange }: AppliancesSectionProps) {
  const [expandedCategories, setExpandedCategories] = useState({
    kitchen: true, // Kitchen expanded by default
    laundry: false,
    bedroom: false,
    living: false,
    other: false,
  })

  const toggleCategory = (category: keyof typeof expandedCategories) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [category]: !prev[category],
    }))
  }

  function updateAppliance(applianceId: string, updates: Partial<ApplianceItem>) {
    const updatedItems = data.items.map((item) => (item.id === applianceId ? { ...item, ...updates } : item))

    const totalAmount = updatedItems.filter((item) => item.enabled).reduce((sum, item) => sum + item.price, 0)

    onChange({
      items: updatedItems,
      totalAmount,
    })
  }

  function resetToDefault(applianceId: string) {
    const appliance = data.items.find((item) => item.id === applianceId)
    if (appliance) {
      updateAppliance(applianceId, { price: appliance.defaultPrice })
    }
  }

  // Group appliances by category
  const groupedAppliances = data.items.reduce(
    (groups, appliance) => {
      const category = appliance.category
      if (!groups[category]) {
        groups[category] = []
      }
      groups[category].push(appliance)
      return groups
    },
    {} as Record<string, ApplianceItem[]>,
  )

  return (
    <div className="space-y-4">
      <p className="text-muted-foreground text-sm">
        2026 mid-tier appliance prices in Dubai, each with its price range. IKEA, Home Centre or second-hand markets can
        cost less.
      </p>

      {Object.entries(groupedAppliances).map(([category, appliances]) => (
        <Card key={category} className="gap-2 pt-4 pb-2">
          <CollapsibleHeader
            level="h4"
            expanded={expandedCategories[category as keyof typeof expandedCategories]}
            onToggle={() => toggleCategory(category as keyof typeof expandedCategories)}
          >
            {CATEGORY_LABELS[category as keyof typeof CATEGORY_LABELS]}
          </CollapsibleHeader>
          {expandedCategories[category as keyof typeof expandedCategories] && (
            <CardContent className="px-4 pb-2">
              <div className="grid gap-4">
                {appliances.map((appliance) => (
                  <div
                    key={appliance.id}
                    className="flex flex-col gap-3 rounded-lg border p-4 md:flex-row md:items-center md:justify-between"
                  >
                    <div className="flex items-center space-x-3">
                      <Checkbox
                        id={`appliance-${appliance.id}`}
                        checked={appliance.enabled}
                        onCheckedChange={(checked) => updateAppliance(appliance.id, { enabled: !!checked })}
                      />
                      <Label htmlFor={`appliance-${appliance.id}`} className="block cursor-pointer space-y-2">
                        <span className="block text-sm font-medium md:text-base">{appliance.name}</span>
                        <span className="text-muted-foreground block text-xs leading-normal">
                          Range: AED {formatNumber(appliance.priceRange.min)}–{formatNumber(appliance.priceRange.max)}
                        </span>
                        <span className="text-muted-foreground block text-xs leading-normal">
                          {appliance.priceRange.notes}
                        </span>
                      </Label>
                    </div>

                    <div className="flex shrink-0 items-center justify-between space-x-2">
                      <div className="flex items-center space-x-2">
                        <Label htmlFor={`price-${appliance.id}`} className="text-sm">
                          AED
                        </Label>
                        <Input
                          id={`price-${appliance.id}`}
                          type="number"
                          aria-label={`Price of ${appliance.name} in AED`}
                          value={appliance.price || ''}
                          onChange={(e) => updateAppliance(appliance.id, { price: Number(e.target.value) })}
                          className="w-24 text-right"
                          disabled={!appliance.enabled}
                        />
                      </div>
                      {appliance.price !== appliance.defaultPrice && (
                        <button
                          type="button"
                          aria-label={`Reset ${appliance.name} price`}
                          onClick={() => resetToDefault(appliance.id)}
                          className="text-muted-foreground hover:text-foreground min-h-6 cursor-pointer text-xs underline"
                          disabled={!appliance.enabled}
                        >
                          Reset
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          )}
        </Card>
      ))}
    </div>
  )
}
