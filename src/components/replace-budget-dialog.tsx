import { useRef } from 'react'
import { Button } from './ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog'

interface ReplaceBudgetDialogProps {
  open: boolean
  onKeep: () => void
  onReplace: () => void
}

export function ReplaceBudgetDialog({ open, onKeep, onReplace }: ReplaceBudgetDialogProps) {
  const focusedBefore = useRef<Element | null>(null)

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onKeep()}>
      <DialogContent
        onOpenAutoFocus={() => {
          focusedBefore.current = document.activeElement
        }}
        // No button opens this dialog, so there is no trigger that would get the focus back
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          const before = focusedBefore.current
          const target =
            before?.isConnected && before !== document.body ? before : document.getElementById('income-trigger')
          if (target instanceof HTMLElement) target.focus()
        }}
      >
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
