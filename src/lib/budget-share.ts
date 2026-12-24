import type { AppliancesData, BudgetData, CustomSpendingItem, SplitRule, SponsorshipConfig } from './budget-calculator'
import { isRecord } from './budget-storage'
import { initialBudgetData } from './initial-budget-data'

const HASH_PREFIX = '#b='
// Bump when old links and files can no longer be read by the readers below
const VERSION = '1'
// A real budget takes about 1,200 characters; the limit keeps a crafted link from unpacking into gigabytes
const MAX_CODE_LENGTH = 40_000
const FILE_APP = 'dubai-budget-planner'
const MAX_FILE_SIZE = 100_000

const MAX_AMOUNT = 1_000_000_000
export const MAX_CHILDREN = 20
const MAX_CUSTOM_ITEMS = 100
const MAX_NAME_LENGTH = 100

// A shared budget may come from a stranger, so every field is checked and a wrong one gets its fallback
type Reader<T> = (value: unknown, fallback: T) => T

function number(min = 0, max = MAX_AMOUNT): Reader<number> {
  return (value, fallback) =>
    typeof value === 'number' && Number.isFinite(value) ? Math.min(Math.max(value, min), max) : fallback
}

const flag: Reader<boolean> = (value, fallback) => (typeof value === 'boolean' ? value : fallback)

function oneOf<T extends string | number>(...allowed: T[]): Reader<T> {
  return (value, fallback) => allowed.find((option) => option === value) ?? fallback
}

// Requires a reader for every field, so a new field in BudgetData does not compile until it has one
function object<T extends object>(readers: { [K in keyof T]-?: Reader<T[K]> }): Reader<T> {
  return (value, fallback) => {
    const source = isRecord(value) ? value : {}
    const result = { ...fallback }
    for (const key of Object.keys(readers) as (keyof T & string)[]) {
      result[key] = readers[key](source[key], fallback[key])
    }
    return result
  }
}

function optional<T>(reader: Reader<T>, whenIncomplete: T): Reader<T | undefined> {
  return (value) => (value === undefined || value === null ? undefined : reader(value, whenIncomplete))
}

const readDate: Reader<string> = (value, fallback) => {
  if (value === '') return ''
  if (typeof value !== 'string' || !/^20\d\d-\d\d-\d\d$/.test(value)) return fallback
  const date = new Date(value)
  // Formatting an impossible date throws, and "2027-02-31" would silently become a day in March
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value) ? value : fallback
}

const readAges: Reader<number[]> = (value, fallback) =>
  Array.isArray(value) ? value.slice(0, MAX_CHILDREN).map((age) => number(0, 99)(age, 5)) : fallback

const readCustomSpending: Reader<CustomSpendingItem[]> = (value, fallback) => {
  if (!Array.isArray(value)) return fallback
  return value
    .slice(0, MAX_CUSTOM_ITEMS)
    .filter(isRecord)
    .map((item, index) => ({
      id: `shared-${index}`,
      category: typeof item.category === 'string' ? item.category.slice(0, MAX_NAME_LENGTH) : 'Other',
      monthlyAmount: number()(item.monthlyAmount, 0),
      isCustom: item.isCustom === true,
    }))
}

// Names, ranges and notes come from the catalogue; a link carries only [id, enabled, price]
const readAppliances: Reader<AppliancesData> = (value, fallback) => {
  if (!Array.isArray(value)) return fallback
  const items = initialBudgetData.appliances.items.flatMap((item) => {
    const shared = value.find((entry) => Array.isArray(entry) && entry[0] === item.id)
    return shared ? [{ ...item, enabled: shared[1] === 1, price: number()(shared[2], item.price) }] : []
  })
  return { items, totalAmount: items.reduce((sum, item) => sum + (item.enabled ? item.price : 0), 0) }
}

const amount = number()
const count = number(0, 1000)
const percentage = number(0, 100)
const exchangeRate = number(0.01, 1000)
const currency = oneOf<'AED' | 'USD'>('AED', 'USD')
const amountType = oneOf<'percentage' | 'fixed'>('percentage', 'fixed')
const split = optional<SplitRule>(object({ type: amountType, value: amount }), { type: 'percentage', value: 0 })

const readBudget = object<BudgetData>({
  preferences: object({
    displayCurrency: currency,
    exchangeRate,
    ignoreEmptyValues: flag,
    visibleSections: object({ household: flag, food: flag, extras: flag, moving: flag }),
  }),
  income: object({ monthlyAmount: amount, currency, exchangeRate }),
  rent: object({
    annualRent: amount,
    rentStartDate: readDate,
    numberOfCheques: oneOf<number>(1, 2, 3, 4, 6, 12),
    securityDeposit: object({ type: amountType, value: amount }),
    ejari: object({ type: oneOf<'online' | 'centres'>('online', 'centres') }),
    housingFee: flag,
    // No field on the page shows these two, so nobody could notice or remove what a link put there
    area: () => '',
    building: () => '',
  }),
  broker: object({ type: amountType, percentage, fixedAmount: amount }),
  appliances: readAppliances,
  utilities: object({
    dewa: object({ enabled: flag, deposit: amount, monthlyUsage: amount }),
    districtCooling: object({ enabled: flag, deposit: amount, activationFee: amount, monthlyAmount: amount }),
    internet: object({
      enabled: flag,
      provider: oneOf<string>('du', 'etisalat', 'virgin', 'custom'),
      monthlyAmount: amount,
    }),
    gas: object({ enabled: flag, deposit: amount, monthlyAmount: amount }),
  }),
  household: object({
    adults: number(1, 1000),
    children: number(0, MAX_CHILDREN),
    childrenAges: readAges,
    nursery: flag,
  }),
  transport: object({
    type: oneOf<BudgetData['transport']['type']>('none', 'car', 'public', 'both'),
    carRental: object({
      category: oneOf<string>('economy', 'sedan', 'suv', 'luxury'),
      monthlyAmount: amount,
      salikCrossings: amount,
      fuelKmPerMonth: amount,
    }),
    publicTransport: object({ zones: oneOf<number>(1, 2, 3), monthlyAmount: amount }),
  }),
  food: object({ monthlyAmount: amount }),
  extras: object({ mobilePhone: amount, gym: amount, streaming: amount, customSpending: readCustomSpending }),
  movingServices: object({ amount }),
  relocationServices: object({
    planeTickets: object({ enabled: flag, adults: count, adultCost: amount, children: count, childrenCost: amount }),
    temporaryStay: object({ enabled: flag, nights: count, costPerNight: amount }),
    airportTransfer: object({ enabled: flag, trips: count, costPerTrip: amount }),
    visaMedicals: object({ enabled: flag, adults: count, adultCost: amount, children: count, childrenCost: amount }),
    pets: object({ enabled: flag, count, costPerPet: amount }),
  }),
  sponsorship: optional(
    object<SponsorshipConfig>({
      enabled: flag,
      rentChequesFromSponsor: optional(number(0, 12), 0),
      broker: split,
      securityDeposit: split,
      dewaDeposit: split,
      relocation: split,
    }),
    { enabled: false },
  ),
})

// Every figure is written out, defaults included, so a later change of the defaults does not alter old links
function pack(data: BudgetData, includeIncome: boolean) {
  const { monthlyAmount, ...income } = data.income
  return {
    ...data,
    income: includeIncome ? data.income : income,
    appliances: data.appliances.items.map(({ id, enabled, price }) => [id, enabled ? 1 : 0, price]),
  }
}

function unpack(packed: unknown): BudgetData | null {
  if (!isRecord(packed) || !isRecord(packed.rent)) return null
  return readBudget(packed, {
    ...initialBudgetData,
    // A left out income must not turn into the default salary, which would look like the sender's own
    income: { ...initialBudgetData.income, monthlyAmount: 0 },
  })
}

async function transform(bytes: Uint8Array<ArrayBuffer>, stream: CompressionStream | DecompressionStream) {
  const output = new Blob([bytes]).stream().pipeThrough(stream)
  return new Uint8Array(await new Response(output).arrayBuffer())
}

export async function encodeBudget(data: BudgetData, { includeIncome }: { includeIncome: boolean }): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(pack(data, includeIncome)))
  // "deflate" ends with a checksum, so a link damaged on the way is rejected rather than opened with wrong figures
  const compressed = await transform(json, new CompressionStream('deflate'))
  const base64 = btoa(Array.from(compressed, (byte) => String.fromCharCode(byte)).join(''))
  return `${VERSION}.${base64.replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')}`
}

export async function decodeBudget(code: string): Promise<BudgetData | null> {
  if (code.length > MAX_CODE_LENGTH) return null
  // Not anchored at the end: messengers sometimes pull the full stop after a link into it
  const [, version, base64] = /^(\d+)\.([\w-]+)/.exec(code) ?? []
  if (version !== VERSION || !base64) return null

  try {
    const compressed = Uint8Array.from(atob(base64.replaceAll('-', '+').replaceAll('_', '/')), (char) =>
      char.charCodeAt(0),
    )
    const json = await transform(compressed, new DecompressionStream('deflate'))
    return unpack(JSON.parse(new TextDecoder().decode(json)))
  } catch {
    return null
  }
}

// Browsers do not send the part after the # to the server
export async function createShareLink(data: BudgetData, options: { includeIncome: boolean }): Promise<string> {
  const { origin, pathname } = window.location
  return `${origin}${pathname}${HASH_PREFIX}${await encodeBudget(data, options)}`
}

/** Returns the budget code of a shared link and removes it from the address bar and the browser history. */
export function takeSharedCode(): string | null {
  const { hash, pathname, search } = window.location
  if (!hash.startsWith(HASH_PREFIX)) return null
  window.history.replaceState(window.history.state, '', `${pathname}${search}`)
  return hash.slice(HASH_PREFIX.length)
}

// A file is the owner's own copy, so unlike a link it always has the income
export function createBudgetFile(data: BudgetData): Blob {
  const content = { app: FILE_APP, version: Number(VERSION), budget: pack(data, true) }
  return new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' })
}

export async function readBudgetFile(file: Blob): Promise<BudgetData | null> {
  if (file.size > MAX_FILE_SIZE) return null

  try {
    const content: unknown = JSON.parse(await file.text())
    if (!isRecord(content) || content.app !== FILE_APP || content.version !== Number(VERSION)) return null
    return unpack(content.budget)
  } catch {
    return null
  }
}
