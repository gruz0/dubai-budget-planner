import { Calendar, DollarSign, Home, Zap } from 'lucide-react'
import { FEES_CHECKED, PRICES_CHECKED } from '../lib/budget-calculator'

export function AssumptionsSection() {
  return (
    <div className="space-y-4">
      <p className="text-muted-foreground text-sm">Our calculations are based on these market assumptions.</p>

      <div className="grid gap-3">
        <div className="flex items-start gap-2">
          <Calendar className="text-muted-foreground mt-1 h-4 w-4 flex-shrink-0" />
          <div>
            <p className="font-medium">Data Currency:</p>
            <p className="text-muted-foreground">
              Market prices checked in {PRICES_CHECKED}. Ejari, DEWA, district cooling and broker fees checked in{' '}
              {FEES_CHECKED}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2">
          <Home className="text-muted-foreground mt-1 h-4 w-4 flex-shrink-0" />
          <div>
            <p className="font-medium">Housing & Real Estate:</p>
            <p className="text-muted-foreground">
              Based on the Dubai rental market, Ejari fees from the Dubai Land Department (AED 177.75 online, AED 220 at
              a trustee centre), a typical 5% broker commission plus 5% VAT, and the Dubai Municipality housing fee of
              5% of annual rent, billed monthly through DEWA
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2">
          <Zap className="text-muted-foreground mt-1 h-4 w-4 flex-shrink-0" />
          <div>
            <p className="font-medium">Utilities & Services:</p>
            <p className="text-muted-foreground">
              DEWA tariffs and connection fees, district cooling rates, telecom packages, and municipal fees as of 2026.
              The cooling deposit is 8 months of the capacity charge, as Emicool and AquaCool publish it, for 4 tons at
              AED 750 per ton a year. The activation fee is their AED 200 plus VAT. Other providers may differ. The DEWA
              fee for closing the account (AED 145 for a flat, AED 320 for a villa) is not included in the totals
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2">
          <DollarSign className="text-muted-foreground mt-1 h-4 w-4 flex-shrink-0" />
          <div>
            <p className="font-medium">Cost Ranges:</p>
            <p className="text-muted-foreground">
              Typical ranges for Dubai market. Actual costs may vary significantly based on lifestyle, area, and
              choices. The rent and savings notes (rent above 40% of income, savings of 10% and 20%) are rules of thumb
            </p>
          </div>
        </div>
      </div>

      <div className="border-t pt-3">
        <p className="text-muted-foreground text-sm">
          <strong>Important:</strong> These are estimates only. Always verify current rates with DEWA, cooling
          providers, real estate agents, and other service providers before making financial decisions. Not affiliated
          with any UAE government entity.
        </p>
      </div>
    </div>
  )
}
