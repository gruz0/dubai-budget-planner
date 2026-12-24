import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import {
  APPLIANCE_ESTIMATES,
  type ApplianceItem,
  type AppliancesData,
  matchingEstimate,
  switchOn,
  withTotal,
} from '../lib/appliances'
import type { PreferencesData } from '../lib/budget-calculator'
import { formatMoney, formatNumber } from '../lib/format'
import { cn } from '../lib/utils'
import { CollapsibleHeader } from './collapsible-header'
import { Button } from './ui/button'
import { Card, CardContent } from './ui/card'
import { Checkbox } from './ui/checkbox'
import { Label } from './ui/label'
import { NumberInput } from './ui/number-input'
import { RadioGroup, RadioGroupItem } from './ui/radio-group'

interface AppliancesSectionProps {
  data: AppliancesData
  preferences: PreferencesData
  onChange: (data: Partial<AppliancesData>) => void
}

const CATEGORY_LABELS = {
  kitchen: 'Kitchen',
  laundry: 'Laundry',
  bedroom: 'Bedroom',
  living: 'Living Room',
  other: 'Other',
}

const OWN_LIST = 'own'

export function AppliancesSection({ data, preferences, onChange }: AppliancesSectionProps) {
  const [customising, setCustomising] = useState(false)
  // Picked by the visitor; a list that matches no estimate counts as their own without it
  const [ownListChosen, setOwnListChosen] = useState(false)
  // Kept while an estimate is selected, so trying one does not lose the visitor's list
  const [ownIds, setOwnIds] = useState<string[] | null>(null)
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
    onChange(withTotal(data.items.map((item) => (item.id === applianceId ? { ...item, ...updates } : item))))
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

  const selectedIds = data.items.filter((item) => item.enabled).map((item) => item.id)
  const estimate = ownListChosen ? undefined : matchingEstimate(data.items)
  const ownList = estimate ? ownIds : selectedIds
  // Always in the list: a row that appears on the first tick would push the checkbox away from the pointer
  const options = [
    ...APPLIANCE_ESTIMATES,
    {
      id: OWN_LIST,
      name: 'Your own list',
      description: ownList ? `${ownList.length} of ${data.items.length} items.` : 'Pick the items yourself.',
      applianceIds: ownList,
    },
  ]

  function chooseOption(optionId: string) {
    const chosen = APPLIANCE_ESTIMATES.find(({ id }) => id === optionId)
    if (chosen) {
      if (!estimate) setOwnIds(selectedIds)
      setOwnListChosen(false)
      onChange(switchOn(data.items, chosen.applianceIds))
      return
    }
    setOwnListChosen(true)
    setCustomising(true)
    if (ownIds) onChange(switchOn(data.items, ownIds))
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <p id="appliances-label" className="text-sm font-medium">
          What do you need to buy?
        </p>
        <RadioGroup
          aria-labelledby="appliances-label"
          aria-describedby="appliances-note"
          value={estimate?.id ?? OWN_LIST}
          onValueChange={chooseOption}
          className="gap-2"
        >
          {options.map(({ id, name, description, applianceIds }) => (
            <Label
              key={id}
              htmlFor={`appliances-${id}`}
              className="has-data-[state=checked]:border-primary not-has-data-[state=checked]:hover:border-primary/50 cursor-pointer items-start gap-3 rounded-lg border p-3 leading-normal"
            >
              <RadioGroupItem
                value={id}
                id={`appliances-${id}`}
                aria-labelledby={`appliances-${id}-name`}
                aria-describedby={`appliances-${id}-description`}
                className="mt-0.5"
              />
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span id={`appliances-${id}-name`} className="flex flex-wrap justify-between gap-x-3">
                  <span>{name}</span>
                  {applianceIds && (
                    <span className="tabular-nums">
                      {formatMoney(switchOn(data.items, applianceIds).totalAmount, preferences)}
                    </span>
                  )}
                </span>
                <span id={`appliances-${id}-description`} className="text-muted-foreground text-xs font-normal">
                  {description}
                </span>
              </span>
            </Label>
          ))}
        </RadioGroup>
        <p id="appliances-note" className="text-muted-foreground text-xs">
          Estimates use 2026 mid-tier prices in Dubai. IKEA, Home Centre or second-hand markets can cost less. Some
          unfurnished homes come with a cooker or a refrigerator, so ask before you buy.
        </p>
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-expanded={customising}
        aria-controls="appliances-list"
        onClick={() => setCustomising(!customising)}
      >
        Customise items and prices
        <ChevronDown
          className={cn('motion-safe:transition-transform motion-safe:duration-200', customising && 'rotate-180')}
          aria-hidden="true"
        />
      </Button>

      <div id="appliances-list" hidden={!customising} className="space-y-4">
        {Object.entries(groupedAppliances).map(([category, appliances]) => (
          <Card key={category} className="gap-2 pt-4 pb-2">
            <CollapsibleHeader
              level="h3"
              expanded={expandedCategories[category as keyof typeof expandedCategories]}
              onToggle={() => toggleCategory(category as keyof typeof expandedCategories)}
            >
              {CATEGORY_LABELS[category as keyof typeof CATEGORY_LABELS]}
              <span className="text-muted-foreground text-xs font-normal tabular-nums">
                {appliances.filter((appliance) => appliance.enabled).length} of {appliances.length}{' '}
                {appliances.length === 1 ? 'item' : 'items'}
              </span>
            </CollapsibleHeader>
            {expandedCategories[category as keyof typeof expandedCategories] && (
              <CardContent className="px-4 pb-2">
                <div className="grid gap-4">
                  {appliances.map((appliance) => (
                    <div
                      key={appliance.id}
                      className="flex flex-col gap-3 rounded-lg border p-4 md:flex-row md:items-center md:justify-between"
                    >
                      <div className="flex items-start space-x-3">
                        <Checkbox
                          id={`appliance-${appliance.id}`}
                          checked={appliance.enabled}
                          aria-labelledby={`appliance-${appliance.id}-name`}
                          aria-describedby={`appliance-${appliance.id}-range`}
                          className="mt-0.5"
                          onCheckedChange={(checked) => updateAppliance(appliance.id, { enabled: !!checked })}
                        />
                        <Label htmlFor={`appliance-${appliance.id}`} className="block cursor-pointer space-y-2">
                          <span
                            id={`appliance-${appliance.id}-name`}
                            className="block text-sm leading-normal font-medium"
                          >
                            {appliance.name}
                          </span>
                          <span
                            id={`appliance-${appliance.id}-range`}
                            className="text-muted-foreground block space-y-2 text-xs leading-normal font-normal"
                          >
                            <span className="block">
                              Range: AED {formatNumber(appliance.priceRange.min)}–
                              {formatNumber(appliance.priceRange.max)}
                            </span>
                            <span className="block">{appliance.priceRange.notes}</span>
                          </span>
                        </Label>
                      </div>

                      <div className="flex shrink-0 items-center justify-between space-x-2">
                        <div className="flex items-center space-x-2">
                          <Label htmlFor={`price-${appliance.id}`} className="text-sm">
                            AED
                          </Label>
                          <NumberInput
                            id={`price-${appliance.id}`}
                            aria-label={`Price of ${appliance.name} in AED`}
                            value={appliance.price}
                            onValueChange={(value) => updateAppliance(appliance.id, { price: value })}
                            className="w-24 text-right"
                            disabled={!appliance.enabled}
                          />
                        </div>
                        {appliance.price !== appliance.defaultPrice && (
                          <button
                            type="button"
                            aria-label={`Reset ${appliance.name} price`}
                            onClick={(event) => {
                              resetToDefault(appliance.id)
                              // The button is about to go. Only from the keyboard, or phones would open theirs
                              if (event.detail === 0) document.getElementById(`price-${appliance.id}`)?.focus()
                            }}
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
    </div>
  )
}
