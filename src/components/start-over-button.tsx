import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Button } from './ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog'

export function StartOverButton({ onConfirm }: { onConfirm: () => void }) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="cursor-pointer">
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only md:not-sr-only">Start Over</span>
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Clear your budget?</DialogTitle>
          <DialogDescription>
            Every figure you entered is deleted from this browser, and you go back to the starting points. This cannot
            be undone.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Keep budget
          </Button>
          <Button variant="destructive" onClick={onConfirm}>
            Clear budget
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
