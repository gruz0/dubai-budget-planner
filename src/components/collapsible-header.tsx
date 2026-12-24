import { ChevronDown, ChevronUp } from 'lucide-react'
import type { ReactNode } from 'react'
import { CardHeader, CardTitle } from './ui/card'

interface CollapsibleHeaderProps {
  expanded: boolean
  onToggle: () => void
  level?: 'h2' | 'h3'
  children: ReactNode
}

export function CollapsibleHeader({ expanded, onToggle, level: Heading = 'h2', children }: CollapsibleHeaderProps) {
  const Chevron = expanded ? ChevronUp : ChevronDown

  return (
    <CardHeader className="px-4">
      <CardTitle className="text-base lg:text-lg">
        <Heading>
          <button
            type="button"
            aria-expanded={expanded}
            onClick={onToggle}
            className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-sm text-left"
          >
            <span className="flex items-center gap-2">{children}</span>
            <Chevron className="text-muted-foreground h-5 w-5 shrink-0" aria-hidden="true" />
          </button>
        </Heading>
      </CardTitle>
    </CardHeader>
  )
}
