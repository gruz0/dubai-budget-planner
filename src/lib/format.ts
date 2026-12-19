import type { PreferencesData } from './budget-calculator'

const numberFormatter = new Intl.NumberFormat('en-US')

/**
 * Formats a number with thousand separators using en-US locale.
 * Always produces consistent output like "15,000" regardless of user's locale.
 */
export function formatNumber(value: number): string {
  return numberFormatter.format(Math.round(value))
}

// An amount held in AED, shown in the currency picked in Preferences
export function formatMoney(
  amountInAED: number,
  { displayCurrency, exchangeRate }: Pick<PreferencesData, 'displayCurrency' | 'exchangeRate'>,
): string {
  const amount = displayCurrency === 'USD' ? amountInAED / exchangeRate : amountInAED
  return `${displayCurrency} ${formatNumber(amount)}`
}
