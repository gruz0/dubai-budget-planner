import {
  AlertTriangle,
  Banknote,
  CalendarCheck,
  ClipboardCheck,
  Clock,
  FileText,
  Home,
  Key,
  type LucideIcon,
  Search,
  Shield,
  Snowflake,
  Sparkles,
  Wifi,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import type { BudgetData, BudgetResults, PreferencesData } from '../lib/budget-calculator'
import { formatMoney } from '../lib/format'
import {
  getChequeTasks,
  getLaterChequeDates,
  getLeaseEndTasks,
  type ImportantTask,
  sortByDate,
} from '../lib/important-tasks'
import { leaseEndDate } from '../lib/refundable-deposits'
import { cn, formatDate, today } from '../lib/utils'
import { AddToCalendarDialog } from './add-to-calendar-dialog'
import { CollapsibleHeader } from './collapsible-header'
import { Button } from './ui/button'
import { Card, CardContent } from './ui/card'

interface ImportantTasksWidgetProps {
  results: BudgetResults
  budgetData: BudgetData
  preferences: PreferencesData
  rentStartDate: string
}

const TASK_ICONS: Record<ImportantTask['type'], { icon: LucideIcon; color: string }> = {
  rent_cheque: { icon: Banknote, color: 'text-green-600 dark:text-green-400' },
  renewal_options: { icon: Search, color: 'text-yellow-600 dark:text-yellow-400' },
  lease_decision: { icon: AlertTriangle, color: 'text-yellow-600 dark:text-yellow-400' },
  internet_disconnection: { icon: Wifi, color: 'text-orange-600 dark:text-orange-400' },
  clearance_certificate: { icon: FileText, color: 'text-purple-600 dark:text-purple-400' },
  district_cooling_clearance: { icon: Snowflake, color: 'text-sky-600 dark:text-sky-400' },
  final_inspection: { icon: ClipboardCheck, color: 'text-indigo-600 dark:text-indigo-400' },
  cleaning_repairs: { icon: Sparkles, color: 'text-cyan-600 dark:text-cyan-400' },
  moving_out: { icon: Home, color: 'text-red-600 dark:text-red-400' },
  key_return: { icon: Key, color: 'text-amber-600 dark:text-amber-400' },
  deposit_return: { icon: Shield, color: 'text-blue-600 dark:text-blue-400' },
}

export function ImportantTasksWidget({ results, budgetData, preferences, rentStartDate }: ImportantTasksWidgetProps) {
  const [expanded, setExpanded] = useState(true)
  const [showAllTasks, setShowAllTasks] = useState(false)

  const importantTasks = useMemo(() => {
    if (!rentStartDate) return []
    const { rent, utilities } = budgetData
    return sortByDate([
      ...getChequeTasks(rent, getLaterChequeDates(rent)),
      ...getLeaseEndTasks(utilities, results.upfront, leaseEndDate(rentStartDate)),
    ])
  }, [budgetData, results.upfront, rentStartDate])

  const displayedTasks = useMemo(() => {
    if (showAllTasks || importantTasks.length <= 3) {
      return importantTasks
    }
    return importantTasks.slice(0, 3)
  }, [importantTasks, showAllTasks])

  const hasMoreTasks = importantTasks.length > 3

  return (
    <Card className="gap-4 py-4 pb-2 lg:px-2">
      <CollapsibleHeader expanded={expanded} onToggle={() => setExpanded(!expanded)}>
        <Clock className="h-5 w-5 text-orange-600 dark:text-orange-400" aria-hidden="true" />
        Important Tasks & Reminders
      </CollapsibleHeader>
      {expanded && (
        <CardContent className="space-y-4 px-4 pb-2">
          {importantTasks.length > 0 ? (
            <div className="space-y-3">
              <AddToCalendarDialog budgetData={budgetData} results={results} />
              {displayedTasks.map((task) => {
                const completed = task.date < today()
                const { icon: Icon, color } = completed
                  ? { icon: CalendarCheck, color: 'text-muted-foreground' }
                  : TASK_ICONS[task.type]

                return (
                  <div key={task.id} className="bg-muted/30 rounded-lg border px-4 py-3">
                    <div className="flex items-start gap-3">
                      <div className="mt-1 flex-shrink-0" aria-hidden="true">
                        <Icon className={cn('h-4 w-4', color)} />
                      </div>
                      <div className="flex-1 space-y-2">
                        <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
                          <h3 className="text-sm font-bold lg:text-base">
                            {task.title}
                            {completed && (
                              <span className="text-muted-foreground ml-2 text-xs font-normal">(Date passed)</span>
                            )}
                          </h3>
                          <span className="text-muted-foreground text-sm font-medium">{formatDate(task.date)}</span>
                        </div>
                        <p className="text-sm">
                          {task.description}
                          {task.amount && (
                            <>
                              {' '}
                              {task.amount.label}:{' '}
                              <span className="whitespace-nowrap">{formatMoney(task.amount.value, preferences)}.</span>
                            </>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })}

              {hasMoreTasks && (
                <div className="pt-2 text-center">
                  {/* One button for both, so that it keeps the keyboard focus */}
                  <Button variant="outline" onClick={() => setShowAllTasks(!showAllTasks)}>
                    {showAllTasks ? 'Show less' : `Show more (${importantTasks.length - 3} remaining)`}
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">
              No important tasks available. Set a rent start date to see reminders.
            </p>
          )}
        </CardContent>
      )}
    </Card>
  )
}
