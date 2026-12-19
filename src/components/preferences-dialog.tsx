import { Settings2 } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { PreferencesSection } from './preferences-section'
import { Button } from './ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog'

interface PreferencesData {
  displayCurrency: 'AED' | 'USD'
  exchangeRate: number
  ignoreEmptyValues: boolean
  visibleSections: {
    household: boolean
    food: boolean
    extras: boolean
    moving: boolean
  }
}

interface PreferencesDialogProps {
  data: PreferencesData
  onChange: (data: Partial<PreferencesData>) => void
  sponsored: boolean
  onSponsoredChange: (sponsored: boolean) => void
  themeToggle: ReactNode
}

export function PreferencesDialog({
  data,
  onChange,
  sponsored,
  onSponsoredChange,
  themeToggle,
}: PreferencesDialogProps) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="cursor-pointer">
          <Settings2 className="h-4 w-4" />
          <span className="sr-only md:not-sr-only">Preferences</span>
        </Button>
      </DialogTrigger>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings2 className="h-5 w-5" />
            Preferences
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 md:space-y-6">
          {themeToggle}
          <PreferencesSection
            data={data}
            onChange={onChange}
            sponsored={sponsored}
            onSponsoredChange={onSponsoredChange}
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}
