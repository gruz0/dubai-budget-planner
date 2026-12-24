import { CalendarPlus, Download } from 'lucide-react'
import { type FormEvent, type ReactNode, useState } from 'react'
import { toast } from 'sonner'
import type { BudgetData, BudgetResults } from '../lib/budget-calculator'
import { createCalendar } from '../lib/calendar-file'
import { getChequeTasks, getLaterChequeDates, getLeaseEndTasks, sortByDate } from '../lib/important-tasks'
import { leaseEndDate } from '../lib/refundable-deposits'
import { downloadFile, formatDate, today } from '../lib/utils'
import { Button } from './ui/button'
import { Checkbox } from './ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog'
import { Input } from './ui/input'
import { Label } from './ui/label'

interface AddToCalendarDialogProps {
  budgetData: BudgetData
  results: BudgetResults
}

export function AddToCalendarDialog(props: AddToCalendarDialogProps) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="cursor-pointer">
          <CalendarPlus className="h-4 w-4" aria-hidden="true" />
          Add to calendar
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add reminders to your calendar</DialogTitle>
          <DialogDescription>
            Check the dates against your contract, then download a file for Google Calendar, Apple Calendar or Outlook.
          </DialogDescription>
        </DialogHeader>
        <ReminderForm {...props} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}

// Rendered only while the dialog is open, so every opening starts from the dates in the budget
function ReminderForm({ budgetData, results, onDone }: AddToCalendarDialogProps & { onDone: () => void }) {
  const { rent, utilities } = budgetData
  const defaultLeaseEnd = leaseEndDate(rent.rentStartDate)
  const [leaseEnd, setLeaseEnd] = useState(defaultLeaseEnd)
  const [chequeDates, setChequeDates] = useState(() => getLaterChequeDates(rent))
  const [choices, setChoices] = useState<Record<string, boolean>>({})
  const [showErrors, setShowErrors] = useState(false)
  const [showEmptyError, setShowEmptyError] = useState(false)

  // Also false for an empty field, and for a year that is still being typed
  const isValidDate = (date: string) => date.length === 10 && date > rent.rentStartDate
  const leaseEndIsValid = isValidDate(leaseEnd)

  const cheques = getChequeTasks(rent, chequeDates)
  const leaseEndTasks = getLeaseEndTasks(utilities, results.upfront, leaseEndIsValid ? leaseEnd : defaultLeaseEnd)

  // A reminder for a day that has passed is left out unless it is asked for
  const isChosen = ({ id, date }: { id: string; date: string }) => choices[id] ?? date >= today()
  // Emptying or retyping a date must not untick its reminder
  const isChequeChosen = (cheque: { id: string; date: string }) =>
    (!isValidDate(cheque.date) && choices[cheque.id] === undefined) || isChosen(cheque)
  const choose = (id: string, chosen: boolean) => setChoices((current) => ({ ...current, [id]: chosen }))

  const chosenCheques = cheques.filter(isChequeChosen)
  const chosenLeaseEndTasks = leaseEndTasks.filter(isChosen)
  const count = chosenCheques.length + chosenLeaseEndTasks.length

  const leaseEndError = showErrors && chosenLeaseEndTasks.length > 0 && !leaseEndIsValid
  const dateError = `Enter a date after the rent start date, ${formatDate(rent.rentStartDate)}.`

  function download(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (count === 0) {
      setShowEmptyError(true)
      return
    }

    const invalidCheque = chosenCheques.find(({ date }) => !isValidDate(date))
    const invalidField =
      invalidCheque?.id ?? (chosenLeaseEndTasks.length > 0 && !leaseEndIsValid ? 'lease-end-date' : undefined)
    if (invalidField) {
      setShowErrors(true)
      document.getElementById(invalidField)?.focus()
      return
    }

    const calendar = createCalendar(sortByDate([...chosenCheques, ...chosenLeaseEndTasks]), rent.rentStartDate)
    downloadFile(new Blob([calendar], { type: 'text/calendar;charset=utf-8' }), 'dubai-move-reminders.ics')
    toast.success('Calendar file downloaded', { description: 'Open it, or import it in your calendar’s settings.' })
    onDone()
  }

  return (
    <form noValidate onSubmit={download} className="min-w-0 space-y-4">
      {cheques.length > 0 && (
        <fieldset className="min-w-0 space-y-3">
          <legend className="font-medium">Rent cheques</legend>
          {cheques.map((cheque, index) => {
            const chosen = isChequeChosen(cheque)
            const invalid = showErrors && chosen && !isValidDate(cheque.date)
            return (
              <div key={cheque.id} className="space-y-1">
                <Reminder
                  id={cheque.id}
                  title={`Cheque ${index + 2} of ${rent.numberOfCheques}`}
                  chosen={chosen}
                  onChoose={choose}
                >
                  <Input
                    id={cheque.id}
                    type="date"
                    aria-label={`Date of cheque ${index + 2} of ${rent.numberOfCheques}`}
                    aria-invalid={invalid}
                    aria-describedby={invalid ? `${cheque.id}-error` : undefined}
                    disabled={!chosen}
                    value={cheque.date}
                    onChange={(event) =>
                      setChequeDates(chequeDates.map((date, i) => (i === index ? event.target.value : date)))
                    }
                    className="tall:scroll-mb-24 ml-auto w-auto"
                  />
                </Reminder>
                {invalid && <FieldError id={`${cheque.id}-error`}>{dateError}</FieldError>}
              </div>
            )
          })}
        </fieldset>
      )}

      <fieldset className="min-w-0 space-y-3 border-t pt-4">
        <legend className="float-left mb-3 w-full font-medium">End of the lease</legend>
        <div className="clear-both space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <Label htmlFor="lease-end-date">Lease end date</Label>
            <Input
              id="lease-end-date"
              type="date"
              aria-invalid={leaseEndError}
              aria-describedby={leaseEndError ? 'lease-end-error' : 'lease-end-hint'}
              value={leaseEnd}
              onChange={(event) => setLeaseEnd(event.target.value)}
              className="tall:scroll-mb-24 ml-auto w-auto"
            />
          </div>
          {leaseEndError ? (
            <FieldError id="lease-end-error">{dateError}</FieldError>
          ) : (
            <p id="lease-end-hint" className="text-muted-foreground text-xs">
              The dates below are counted back from it.
            </p>
          )}
        </div>
        {leaseEndTasks.map((task) => (
          <Reminder
            key={task.id}
            id={task.id}
            title={task.title}
            chosen={isChosen(task)}
            onChoose={choose}
            describedBy={`${task.id}-date`}
          >
            <span id={`${task.id}-date`} className="text-muted-foreground text-sm whitespace-nowrap tabular-nums">
              {leaseEndIsValid ? formatDate(task.date) : 'No date'}
            </span>
          </Reminder>
        ))}
      </fieldset>

      <p className="text-muted-foreground text-xs">
        The file has no amounts in it. Google Calendar imports it on a computer, under Settings.
      </p>

      <div className="bg-background tall:sticky -bottom-6 -mx-6 -mb-6 border-t px-6 py-4">
        {/* In the page before it has text, so that a screen reader announces it */}
        <p role="alert" className="text-destructive text-xs not-empty:mb-2">
          {showEmptyError && count === 0 ? 'Choose at least one reminder.' : ''}
        </p>
        <Button type="submit" className="w-full cursor-pointer">
          <Download className="h-4 w-4" aria-hidden="true" />
          Download {count || ''} {count === 1 ? 'reminder' : 'reminders'}
        </Button>
      </div>
    </form>
  )
}

interface ReminderProps {
  id: string
  title: string
  chosen: boolean
  onChoose: (id: string, chosen: boolean) => void
  describedBy?: string
  children: ReactNode
}

function Reminder({ id, title, chosen, onChoose, describedBy, children }: ReminderProps) {
  return (
    // A date field drops below its label when the two do not fit; a written date stays beside it
    <div className="flex items-center justify-between gap-x-3 gap-y-1 has-[input[type=date]]:flex-wrap">
      <div className="flex min-w-0 items-center gap-2">
        <Checkbox
          id={`${id}-chosen`}
          aria-describedby={describedBy}
          checked={chosen}
          onCheckedChange={(checked) => onChoose(id, checked === true)}
          className="tall:scroll-mb-24"
        />
        <Label htmlFor={`${id}-chosen`} className="cursor-pointer leading-normal">
          {title}
        </Label>
      </div>
      {children}
    </div>
  )
}

function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="text-destructive text-xs">
      {children}
    </p>
  )
}
