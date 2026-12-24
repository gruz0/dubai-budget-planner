import type { RelocationServicesData, SponsorshipConfig } from '../lib/budget-calculator'
import { formatNumber } from '../lib/format'
import { InfoTip } from './info-tip'
import { SplitButton } from './split-button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Checkbox } from './ui/checkbox'
import { Label } from './ui/label'
import { NumberInput } from './ui/number-input'

interface RelocationServicesSectionProps {
  data: RelocationServicesData
  onChange: (data: Partial<RelocationServicesData>) => void
  sponsorship?: SponsorshipConfig
  onSponsorshipChange?: (updates: Partial<SponsorshipConfig>) => void
}

export function RelocationServicesSection({
  data,
  onChange,
  sponsorship,
  onSponsorshipChange,
}: RelocationServicesSectionProps) {
  function updateSubsection<K extends keyof RelocationServicesData>(
    section: K,
    updates: Partial<RelocationServicesData[K]>,
  ) {
    onChange({
      [section]: { ...data[section], ...updates },
    })
  }

  // Calculate total relocation costs
  const planeTickets = data.planeTickets.enabled
    ? data.planeTickets.adults * data.planeTickets.adultCost +
      data.planeTickets.children * data.planeTickets.childrenCost
    : 0

  const hotelStay = data.temporaryStay.enabled ? data.temporaryStay.nights * data.temporaryStay.costPerNight : 0

  const airportTaxi = data.airportTransfer.enabled ? data.airportTransfer.trips * data.airportTransfer.costPerTrip : 0

  const visaMedicals = data.visaMedicals.enabled
    ? data.visaMedicals.adults * data.visaMedicals.adultCost +
      data.visaMedicals.children * data.visaMedicals.childrenCost
    : 0

  const petTransport = data.pets.enabled ? data.pets.count * data.pets.costPerPet : 0

  const totalRelocationCosts = Math.round(planeTickets + hotelStay + airportTaxi + visaMedicals + petTransport)

  return (
    <div className="space-y-4">
      <p className="text-muted-foreground text-sm">
        One-time relocation expenses for moving to Dubai. Useful for individuals, companies planning employee
        relocations, and relocation agencies.
      </p>

      {/* Plane Tickets */}
      <Card className="gap-4 pt-4 pb-2">
        <CardHeader className="px-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="plane-tickets-enabled"
              checked={data.planeTickets.enabled}
              onCheckedChange={(checked) => updateSubsection('planeTickets', { enabled: !!checked })}
            />
            <CardTitle className="text-sm lg:text-base">
              <label htmlFor="plane-tickets-enabled" className="cursor-pointer">
                Plane Tickets
              </label>
            </CardTitle>
            <InfoTip label="About plane tickets">
              Flight tickets for employees, family members, or dependents. Prices vary by origin, season, and booking
              time.
            </InfoTip>
          </div>
        </CardHeader>
        {data.planeTickets.enabled && (
          <CardContent className="space-y-4 px-4 pb-2">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="adults-count">Adults</Label>
                <NumberInput
                  id="adults-count"
                  integer
                  value={data.planeTickets.adults}
                  onValueChange={(value) =>
                    updateSubsection('planeTickets', {
                      adults: value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="adult-cost">Cost per Adult (AED)</Label>
                <NumberInput
                  id="adult-cost"
                  step="100"
                  value={data.planeTickets.adultCost}
                  onValueChange={(value) =>
                    updateSubsection('planeTickets', {
                      adultCost: value,
                    })
                  }
                />
                <p className="text-muted-foreground text-xs">Typical range: AED 1,500–3,000 per adult</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="children-count">Children</Label>
                <NumberInput
                  id="children-count"
                  integer
                  value={data.planeTickets.children}
                  onValueChange={(value) =>
                    updateSubsection('planeTickets', {
                      children: value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="children-cost">Cost per Child (AED)</Label>
                <NumberInput
                  id="children-cost"
                  step="100"
                  value={data.planeTickets.childrenCost}
                  onValueChange={(value) =>
                    updateSubsection('planeTickets', {
                      childrenCost: value,
                    })
                  }
                />
                <p className="text-muted-foreground text-xs">Usually 10–20% less than adult tickets</p>
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Temporary Stay */}
      <Card className="gap-4 pt-4 pb-2">
        <CardHeader className="px-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="temporary-stay-enabled"
              checked={data.temporaryStay.enabled}
              onCheckedChange={(checked) => updateSubsection('temporaryStay', { enabled: !!checked })}
            />
            <CardTitle className="text-sm lg:text-base">
              <label htmlFor="temporary-stay-enabled" className="cursor-pointer">
                Temporary Stay (Hotels / Apartments)
              </label>
            </CardTitle>
            <InfoTip label="About temporary stay">
              Hotel, serviced apartment, or Airbnb accommodation while searching for permanent housing in Dubai.
            </InfoTip>
          </div>
        </CardHeader>
        {data.temporaryStay.enabled && (
          <CardContent className="space-y-4 px-4 pb-2">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="nights">Number of Nights</Label>
                <NumberInput
                  id="nights"
                  integer
                  value={data.temporaryStay.nights}
                  onValueChange={(value) =>
                    updateSubsection('temporaryStay', {
                      nights: value,
                    })
                  }
                />
                <p className="text-muted-foreground text-xs">Usually 3–14 nights while house hunting</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="cost-per-night">Cost per Night (AED)</Label>
                <NumberInput
                  id="cost-per-night"
                  step="50"
                  value={data.temporaryStay.costPerNight}
                  onValueChange={(value) =>
                    updateSubsection('temporaryStay', {
                      costPerNight: value,
                    })
                  }
                />
                <p className="text-muted-foreground text-xs">
                  Dubai average: AED 470/night (January–August 2026), higher in winter
                </p>
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Airport Transfer */}
      <Card className="gap-4 pt-4 pb-2">
        <CardHeader className="px-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="airport-transfer-enabled"
              checked={data.airportTransfer.enabled}
              onCheckedChange={(checked) => updateSubsection('airportTransfer', { enabled: !!checked })}
            />
            <CardTitle className="text-sm lg:text-base">
              <label htmlFor="airport-transfer-enabled" className="cursor-pointer">
                Airport Transfer / Taxi
              </label>
            </CardTitle>
            <InfoTip label="About airport transfers">
              Taxi, Careem/Uber, or private driver transfers from Dubai International Airport to your accommodation.
            </InfoTip>
          </div>
        </CardHeader>
        {data.airportTransfer.enabled && (
          <CardContent className="space-y-4 px-4 pb-2">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="trips">Number of Trips</Label>
                <NumberInput
                  id="trips"
                  integer
                  value={data.airportTransfer.trips}
                  onValueChange={(value) =>
                    updateSubsection('airportTransfer', {
                      trips: value,
                    })
                  }
                />
                <p className="text-muted-foreground text-xs">Usually 2 trips (arrival + departure)</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="cost-per-trip">Cost per Trip (AED)</Label>
                <NumberInput
                  id="cost-per-trip"
                  step="10"
                  value={data.airportTransfer.costPerTrip}
                  onValueChange={(value) =>
                    updateSubsection('airportTransfer', {
                      costPerTrip: value,
                    })
                  }
                />
                <p className="text-muted-foreground text-xs">Typical range: AED 50–150 per trip</p>
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Visa & Medicals */}
      <Card className="gap-4 pt-4 pb-2">
        <CardHeader className="px-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="visa-medicals-enabled"
              checked={data.visaMedicals.enabled}
              onCheckedChange={(checked) => updateSubsection('visaMedicals', { enabled: !!checked })}
            />
            <CardTitle className="text-sm lg:text-base">
              <label htmlFor="visa-medicals-enabled" className="cursor-pointer">
                Visa & Medicals
              </label>
            </CardTitle>
            <InfoTip label="About visa and medicals">
              Entry permit, residence visa stamping, Emirates ID, and mandatory medical tests required for UAE
              residency.
            </InfoTip>
          </div>
        </CardHeader>
        {data.visaMedicals.enabled && (
          <CardContent className="space-y-4 px-4 pb-2">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="visa-adults">Adults</Label>
                <NumberInput
                  id="visa-adults"
                  integer
                  value={data.visaMedicals.adults}
                  onValueChange={(value) =>
                    updateSubsection('visaMedicals', {
                      adults: value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="visa-adult-cost">Cost per Adult (AED)</Label>
                <NumberInput
                  id="visa-adult-cost"
                  step="100"
                  value={data.visaMedicals.adultCost}
                  onValueChange={(value) =>
                    updateSubsection('visaMedicals', {
                      adultCost: value,
                    })
                  }
                />
                <p className="text-muted-foreground text-xs">
                  Typical range: AED 4,000–6,500 per adult, with basic health insurance
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="visa-children">Children</Label>
                <NumberInput
                  id="visa-children"
                  integer
                  value={data.visaMedicals.children}
                  onValueChange={(value) =>
                    updateSubsection('visaMedicals', {
                      children: value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="visa-children-cost">Cost per Child (AED)</Label>
                <NumberInput
                  id="visa-children-cost"
                  step="100"
                  value={data.visaMedicals.childrenCost}
                  onValueChange={(value) =>
                    updateSubsection('visaMedicals', {
                      childrenCost: value,
                    })
                  }
                />
                <p className="text-muted-foreground text-xs">Usually lower than adult fees</p>
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Pets */}
      <Card className="gap-4 pt-4 pb-2">
        <CardHeader className="px-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="pets-enabled"
              checked={data.pets.enabled}
              onCheckedChange={(checked) => updateSubsection('pets', { enabled: !!checked })}
            />
            <CardTitle className="text-sm lg:text-base">
              <label htmlFor="pets-enabled" className="cursor-pointer">
                Pets (Optional)
              </label>
            </CardTitle>
            <InfoTip label="About pet relocation">
              Costs for transporting pets including air cargo, veterinary certificates, import permits, and quarantine
              if required.
            </InfoTip>
          </div>
        </CardHeader>
        {data.pets.enabled && (
          <CardContent className="space-y-4 px-4 pb-2">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="pets-count">Number of Pets</Label>
                <NumberInput
                  id="pets-count"
                  integer
                  value={data.pets.count}
                  onValueChange={(value) =>
                    updateSubsection('pets', {
                      count: value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pets-cost">Cost per Pet (AED)</Label>
                <NumberInput
                  id="pets-cost"
                  step="500"
                  value={data.pets.costPerPet}
                  onValueChange={(value) =>
                    updateSubsection('pets', {
                      costPerPet: value,
                    })
                  }
                />
                <p className="text-muted-foreground text-xs">Typical range: AED 8,000–22,000 per pet</p>
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      {sponsorship?.enabled && onSponsorshipChange && totalRelocationCosts > 0 && (
        <div className="border-info-border bg-info rounded-lg border p-4">
          <div className="flex flex-col items-center justify-between gap-2 md:flex-row">
            <div>
              <p className="text-sm font-medium">Split total relocation costs?</p>
              <p className="mt-1 text-xs">Total: AED {formatNumber(totalRelocationCosts)}</p>
            </div>
            <SplitButton
              amount={totalRelocationCosts}
              currentRule={sponsorship?.relocation}
              onChange={(rule) => {
                onSponsorshipChange({
                  relocation: rule,
                })
              }}
              label="Relocation Costs"
            />
          </div>
        </div>
      )}
    </div>
  )
}
