import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../lib/utils'
import { CardHeader, CardTitle } from './ui/card'

interface CollapsibleHeaderProps {
  expanded: boolean
  onToggle: () => void
  level?: 'h2' | 'h3'
  children: ReactNode
}

export function CollapsibleHeader({ expanded, onToggle, level: Heading = 'h2', children }: CollapsibleHeaderProps) {
  return (
    <CardHeader className="px-4">
      <CardTitle className={Heading === 'h2' ? 'text-base lg:text-lg' : 'text-sm lg:text-base'}>
        <Heading>
          <button
            type="button"
            aria-expanded={expanded}
            onClick={onToggle}
            className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-sm text-left"
          >
            <span className="flex items-center gap-2">{children}</span>
            <ChevronDown
              className={cn(
                'text-muted-foreground h-5 w-5 shrink-0 motion-safe:transition-transform motion-safe:duration-200',
                expanded && 'rotate-180',
              )}
              aria-hidden="true"
            />
          </button>
        </Heading>
      </CardTitle>
    </CardHeader>
  )
}
