import { Button } from './ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog'

interface ReplaceBudgetDialogProps {
  open: boolean
  onKeep: () => void
  onReplace: () => void
}

export function ReplaceBudgetDialog({ open, onKeep, onReplace }: ReplaceBudgetDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onKeep()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Replace your budget?</DialogTitle>
          <DialogDescription>
            The budget you are opening takes the place of the one saved in this browser. This cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={onKeep}>
            Keep my budget
          </Button>
          <Button variant="destructive" onClick={onReplace}>
            Replace budget
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
