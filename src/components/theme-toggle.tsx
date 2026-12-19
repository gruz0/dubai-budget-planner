import { Monitor, Moon, Sun } from 'lucide-react'
import type { Theme } from '../theme'
import { Button } from './ui/button'

const options: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: 'system', label: 'System', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
]

export function ThemeToggle({ theme, onChange }: { theme: Theme; onChange: (theme: Theme) => void }) {
  return (
    <div className="space-y-3">
      <p id="theme-label" className="text-sm font-medium md:text-base">
        Theme
      </p>
      <p className="text-muted-foreground text-sm">Choose how the planner looks.</p>
      {/* biome-ignore lint/a11y/useSemanticElements: a fieldset would restyle a plain button row */}
      <div role="group" aria-labelledby="theme-label" className="flex flex-wrap gap-2">
        {options.map(({ value, label, icon: Icon }) => (
          <Button
            key={value}
            type="button"
            variant={theme === value ? 'default' : 'outline'}
            size="sm"
            aria-pressed={theme === value}
            onClick={() => onChange(value)}
            className="flex-1 sm:flex-none"
          >
            <Icon className="h-4 w-4" />
            {label}
          </Button>
        ))}
      </div>
    </div>
  )
}
