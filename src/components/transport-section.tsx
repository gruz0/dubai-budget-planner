import { ASSUMPTIONS, getPublicTransportCost, PRICES_CHECKED, type TransportData } from '../lib/budget-calculator'
import { formatNumber } from '../lib/format'
import { InfoTip } from './info-tip'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Label } from './ui/label'
import { NumberInput } from './ui/number-input'
import { RadioGroup, RadioGroupItem } from './ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'

interface TransportSectionProps {
  data: TransportData
  onChange: (data: Partial<TransportData>) => void
}

export function TransportSection({ data, onChange }: TransportSectionProps) {
  function updateTransportType(type: string) {
    const newData: Partial<TransportData> = {
      type: type as TransportData['type'],
    }

    // Update public transport cost when zones change
    if (type === 'public' || type === 'both') {
      newData.publicTransport = {
        ...data.publicTransport,
        monthlyAmount: getPublicTransportCost(data.publicTransport.zones),
      }
    }

    onChange(newData)
  }

  const carCategories = [
    {
      value: 'economy',
      label: 'Economy (Nissan Sunny, etc.)',
      cost: '1,100–1,800',
      typical: 1500,
    },
    {
      value: 'sedan',
      label: 'Sedan (Corolla, Altima, etc.)',
      cost: '1,700–2,400',
      typical: 2000,
    },
    { value: 'suv', label: 'SUV (Kia Sportage, Mazda CX-5, etc.)', cost: '2,300–2,900', typical: 2700 },
    {
      value: 'luxury',
      label: 'Luxury (Audi, Lexus, etc.)',
      cost: '4,500–13,000+',
      typical: 6000,
    },
  ]

  const fuelCost = (data.carRental.fuelKmPerMonth / ASSUMPTIONS.fuelKmPerL) * ASSUMPTIONS.fuelPricePerL
  const salikCost = data.carRental.salikCrossings * ASSUMPTIONS.salikPerCrossing

  return (
    <div className="space-y-6">
      <RadioGroup aria-label="Transport" value={data.type} onValueChange={updateTransportType}>
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="none" id="transport-none" />
            <Label htmlFor="transport-none">No transport needed</Label>
          </div>

          <div className="flex items-center space-x-2">
            <RadioGroupItem value="car" id="transport-car" />
            <Label htmlFor="transport-car">Car rental only</Label>
          </div>

          <div className="flex items-center space-x-2">
            <RadioGroupItem value="public" id="transport-public" />
            <Label htmlFor="transport-public">Public transport only</Label>
          </div>

          <div className="flex items-center space-x-2">
            <RadioGroupItem value="both" id="transport-both" />
            <Label htmlFor="transport-both">Both car and public transport</Label>
          </div>
        </div>
      </RadioGroup>

      {(data.type === 'car' || data.type === 'both') && (
        <Card className="gap-4 pt-4 pb-2">
          <CardHeader className="px-4">
            <CardTitle className="text-sm lg:text-base">
              <h3>
                <span aria-hidden="true">🚗</span> Car Rental
              </h3>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 px-4 pb-2">
            <div className="space-y-2">
              <Label htmlFor="car-category">Car Category</Label>
              <Select
                value={data.carRental.category}
                onValueChange={(value) => {
                  const category = carCategories.find((c) => c.value === value)
                  onChange({
                    carRental: {
                      ...data.carRental,
                      category: value,
                      monthlyAmount: category?.typical ?? data.carRental.monthlyAmount,
                    },
                  })
                }}
              >
                <SelectTrigger id="car-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {carCategories.map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.label} (AED {category.cost}/month)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="car-monthly">Monthly Rental (AED)</Label>
                <NumberInput
                  id="car-monthly"
                  value={data.carRental.monthlyAmount}
                  onValueChange={(value) =>
                    onChange({
                      carRental: {
                        ...data.carRental,
                        monthlyAmount: value,
                      },
                    })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="salik-crossings">Salik Crossings/Month</Label>
                <NumberInput
                  id="salik-crossings"
                  integer
                  value={data.carRental.salikCrossings}
                  onValueChange={(value) =>
                    onChange({
                      carRental: {
                        ...data.carRental,
                        salikCrossings: value,
                      },
                    })
                  }
                />
                <p className="text-muted-foreground text-xs">
                  AED 6.30 per crossing at peak times, with VAT. Off-peak is AED 4.20
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="fuel-km">Driving Distance (km/month)</Label>
                <NumberInput
                  id="fuel-km"
                  value={data.carRental.fuelKmPerMonth}
                  onValueChange={(value) =>
                    onChange({
                      carRental: {
                        ...data.carRental,
                        fuelKmPerMonth: value,
                      },
                    })
                  }
                />
                <p className="text-muted-foreground text-xs">
                  Fuel at AED {ASSUMPTIONS.fuelPricePerL} per litre (Special 95, {PRICES_CHECKED}). The price changes
                  monthly
                </p>
              </div>
            </div>

            <div className="border-info-border bg-info rounded-lg border p-3">
              <p className="text-info-foreground text-sm">
                <strong>Estimated additional costs:</strong> Fuel: AED {formatNumber(fuelCost)}/month, Salik: AED{' '}
                {formatNumber(salikCost)}/month
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {(data.type === 'public' || data.type === 'both') && (
        <Card className="gap-4 pt-4 pb-2">
          <CardHeader className="px-4">
            <CardTitle className="flex items-center gap-1 text-sm lg:text-base">
              <h3>
                <span aria-hidden="true">🚇</span> Public Transport
              </h3>
              <InfoTip label="About Dubai public transport">
                Metro, buses, trams, and marine transport. Silver NOL card recommended for residents.
              </InfoTip>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 px-4 pb-2">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="transport-zones">NOL Card Zones</Label>
                <Select
                  value={data.publicTransport.zones.toString()}
                  onValueChange={(value) => {
                    const zones = Number(value)
                    onChange({
                      publicTransport: {
                        zones,
                        monthlyAmount: getPublicTransportCost(zones),
                      },
                    })
                  }}
                >
                  <SelectTrigger id="transport-zones">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 zone: AED 140/month</SelectItem>
                    <SelectItem value="2">2 zones: AED 230/month</SelectItem>
                    <SelectItem value="3">3 zones: AED 350/month</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="transport-monthly">Monthly Cost (AED)</Label>
                <NumberInput
                  id="transport-monthly"
                  value={data.publicTransport.monthlyAmount}
                  onValueChange={(value) =>
                    onChange({
                      publicTransport: {
                        ...data.publicTransport,
                        monthlyAmount: value,
                      },
                    })
                  }
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {data.type === 'both' && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950">
          <p className="text-sm text-amber-800 dark:text-amber-200">
            <strong>
              <span aria-hidden="true">⚠️</span> Note:
            </strong>{' '}
            You’ve selected both car and public transport. This is common in Dubai but consider if you need both to
            avoid overspending.
          </p>
        </div>
      )}
    </div>
  )
}
