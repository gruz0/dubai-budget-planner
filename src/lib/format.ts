import type { PreferencesData } from './budget-calculator'

const numberFormatter = new Intl.NumberFormat('en-US')

/**
 * Formats a number with thousand separators using en-US locale.
 * Always produces consistent output like "15,000" regardless of user's locale.
 */
export function formatNumber(value: number): string {
  return numberFormatter.format(Math.round(value))
}

type DisplayCurrency = Pick<PreferencesData, 'displayCurrency' | 'exchangeRate'>

/** An amount held in AED, in the currency picked in Preferences but without its name, for a table that names it once. */
export function formatAmount(amountInAED: number, { displayCurrency, exchangeRate }: DisplayCurrency): string {
  return formatNumber(displayCurrency === 'USD' ? amountInAED / exchangeRate : amountInAED)
}

// An amount held in AED, shown in the currency picked in Preferences
export function formatMoney(amountInAED: number, preferences: DisplayCurrency): string {
  return `${preferences.displayCurrency} ${formatAmount(amountInAED, preferences)}`
}
