import { type AppliancesData, restoreAppliances } from './appliances'
import type { BudgetData } from './budget-calculator'
import { initialBudgetData } from './initial-budget-data'

// Bump the version when BudgetData changes shape in a way old saves cannot survive
const STORAGE_KEY = 'dubai-budget-planner:budget:v1'

export const DEFAULT_OPEN_SECTIONS = ['income', 'rent']

export interface SavedBudget {
  budgetData: BudgetData
  openSections: string[]
  calculationTracked: boolean
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

// Fills in sections and fields that a save from an older release may be missing
function withDefaults(saved: Record<string, unknown>): BudgetData {
  const merged: Record<string, unknown> = {}
  for (const [section, defaults] of Object.entries(initialBudgetData)) {
    const value = saved[section]
    merged[section] = isRecord(value) ? { ...defaults, ...value } : defaults
  }
  const budgetData = merged as unknown as BudgetData
  // Saves up to 1.4 could hold a separate typing centre price, which is now the trustee centre one
  if ((budgetData.rent.ejari?.type as string) === 'offline') {
    budgetData.rent = { ...budgetData.rent, ejari: { type: 'centres' } }
  }
  budgetData.utilities = { ...budgetData.utilities, districtCooling: withActivationFee(saved.utilities) }
  budgetData.appliances = withEveryAppliance(saved.appliances)
  return budgetData
}

// Older saves have one cooling amount and no activation fee.
// A budget that already counts that amount keeps its total, so its fee starts at 0
function withActivationFee(utilities: unknown): BudgetData['utilities']['districtCooling'] {
  const defaults = initialBudgetData.utilities.districtCooling
  const saved = isRecord(utilities) && isRecord(utilities.districtCooling) ? utilities.districtCooling : {}
  return { ...defaults, ...(saved.enabled === true && { activationFee: 0 }), ...saved }
}

function withEveryAppliance(appliances: unknown): AppliancesData {
  const items = isRecord(appliances) && Array.isArray(appliances.items) ? appliances.items.filter(isRecord) : []
  return restoreAppliances(({ id, price }) => {
    const saved = items.find((item) => item.id === id)
    return saved && { enabled: saved.enabled === true, price: typeof saved.price === 'number' ? saved.price : price }
  })
}

export function parseSavedBudget(raw: string | null): SavedBudget | null {
  if (!raw) return null

  try {
    const parsed: unknown = JSON.parse(raw)
    if (!isRecord(parsed) || !isRecord(parsed.budgetData)) return null

    return {
      budgetData: withDefaults(parsed.budgetData),
      openSections: Array.isArray(parsed.openSections)
        ? parsed.openSections.filter((section): section is string => typeof section === 'string')
        : DEFAULT_OPEN_SECTIONS,
      // Older saves set hasUnlockedSections when they sent the event
      calculationTracked: parsed.calculationTracked === true || parsed.hasUnlockedSections === true,
    }
  } catch {
    return null
  }
}

// Storage can throw in private windows or when site data is blocked; the planner works without it
export function loadSavedBudget(): SavedBudget | null {
  try {
    return parseSavedBudget(localStorage.getItem(STORAGE_KEY))
  } catch {
    return null
  }
}

export function saveBudget(saved: SavedBudget) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved))
  } catch {
    // Nothing to do: the budget simply will not survive a reload
  }
}

export function clearSavedBudget() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Nothing was stored
  }
}
