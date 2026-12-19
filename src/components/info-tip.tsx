import { Info, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover'

interface InfoTipProps {
  label: string
  icon?: LucideIcon
  children: ReactNode
}

// Opens on click, so it works with a mouse, a keyboard and a touch screen alike
export function InfoTip({ label, icon: Icon = Info, children }: InfoTipProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={label}
          className="text-muted-foreground hover:text-foreground inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full"
        >
          <Icon className="size-4" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent aria-label={label} className="text-sm font-normal">
        {children}
      </PopoverContent>
    </Popover>
  )
}
