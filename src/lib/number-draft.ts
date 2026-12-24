import { clamp } from './utils'

export interface NumberRange {
  min: number
  max: number
  integer?: boolean
}

/**
 * Reads what is being typed into a number field.
 * The text is kept as typed, so "0." can become "0.05", unless the number is one the field cannot hold.
 */
export function readNumberDraft(text: string, { min, max, integer }: NumberRange): { text: string; value: number } {
  if (text === '') return { text, value: clamp(0, min, max) }

  const typed = Number(text)
  const value = clamp(integer ? Math.trunc(typed) : typed, min, max)
  // A leading zero left over from the old value: "05" is 5
  return { text: value === typed ? text.replace(/^0+(?=\d)/, '') : String(value), value }
}
