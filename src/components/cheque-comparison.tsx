import { Check } from 'lucide-react'
import { type BudgetData, compareCheques } from '../lib/budget-calculator'
import { formatMoney } from '../lib/format'
import { cn } from '../lib/utils'
import { Button } from './ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table'

interface ChequeComparisonProps {
  budgetData: BudgetData
  onSelect: (numberOfCheques: number) => void
}

export function ChequeComparison({ budgetData, onSelect }: ChequeComparisonProps) {
  const options = compareCheques(budgetData)
  if (options.length === 0) return null

  const sponsored = options.some((option) => option.sponsorPays > 0)
  const money = (amount: number) => formatMoney(amount, budgetData.preferences)

  return (
    <div className="space-y-2">
      <p id="cheque-comparison-title" className="text-sm font-medium">
        Compare cheque options
      </p>
      <div className="overflow-hidden rounded-lg border">
        <Table
          aria-labelledby="cheque-comparison-title"
          className="tabular-nums max-sm:[&_td]:px-1.5 max-sm:[&_th]:px-1.5"
        >
          <TableHeader>
            <TableRow>
              <TableHead>Pay in</TableHead>
              <TableHead className="text-right max-[389px]:hidden">Each cheque</TableHead>
              {/* Phones have room for one total, and month one is the one to plan for; the narrowest show only that */}
              <TableHead className="hidden text-right sm:table-cell">Up-front total</TableHead>
              <TableHead className="text-right">
                Cash needed <br className="sm:hidden" />
                in month one
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {options.map(({ cheques, chequeAmount, upfront, monthOneCash }) => {
              const selected = cheques === budgetData.rent.numberOfCheques

              return (
                <TableRow key={cheques} data-state={selected ? 'selected' : undefined}>
                  <th scope="row" className="p-2 text-left font-normal">
                    <Button
                      type="button"
                      variant={selected ? 'default' : 'outline'}
                      size="sm"
                      aria-pressed={selected}
                      onClick={() => onSelect(cheques)}
                      className={cn('w-28 justify-start has-[>svg]:px-2', !selected && 'border-input')}
                    >
                      <Check className={selected ? undefined : 'invisible'} aria-hidden="true" />
                      {cheques} {cheques === 1 ? 'cheque' : 'cheques'}
                    </Button>
                  </th>
                  <TableCell className="text-right max-[389px]:hidden">{money(chequeAmount)}</TableCell>
                  <TableCell className="hidden text-right sm:table-cell">{money(upfront)}</TableCell>
                  <TableCell className="text-right font-semibold">{money(monthOneCash)}</TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
      <p className="text-muted-foreground text-xs">
        Every row uses the same annual rent. Fewer cheques typically mean lower rent, so change the rent above to test
        an offer.{sponsored && ' The totals leave out what your sponsor pays.'}
      </p>
    </div>
  )
}
