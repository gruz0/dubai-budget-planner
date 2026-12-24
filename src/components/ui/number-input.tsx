import type * as React from 'react'
import { useState } from 'react'

import { readNumberDraft } from '../../lib/number-draft'
import { Input } from './input'

interface NumberInputProps
  extends Omit<React.ComponentProps<'input'>, 'type' | 'value' | 'onChange' | 'onBlur' | 'min' | 'max'> {
  value: number
  onValueChange: (value: number) => void
  min?: number
  max?: number
  integer?: boolean
}

// Shows the text as typed while the field is being edited, and the number in use once it is left
export function NumberInput({
  value,
  onValueChange,
  min = 0,
  max = Number.POSITIVE_INFINITY,
  integer,
  step = integer ? 1 : 'any',
  ...props
}: NumberInputProps) {
  const [draft, setDraft] = useState<string | null>(null)

  return (
    <Input
      {...props}
      type="number"
      inputMode={integer ? 'numeric' : 'decimal'}
      min={min}
      max={Number.isFinite(max) ? max : undefined}
      step={step}
      value={draft ?? value}
      onChange={(e) => {
        const next = readNumberDraft(e.target.value, { min, max, integer })
        setDraft(next.text)
        onValueChange(next.value)
      }}
      onBlur={() => setDraft(null)}
    />
  )
}
