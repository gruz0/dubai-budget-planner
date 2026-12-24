export interface ApplianceItem {
  id: string
  name: string
  enabled: boolean
  price: number
  defaultPrice: number
  category: 'kitchen' | 'laundry' | 'bedroom' | 'living' | 'other'
  priceRange: {
    min: number
    max: number
    notes: string
  }
}

export interface AppliancesData {
  items: ApplianceItem[]
  totalAmount: number
}

/** Every appliance and piece of furniture the planner knows. Sources are in docs/price-sources.md */
const CATALOGUE: ApplianceItem[] = [
  {
    id: 'fridge',
    name: 'Refrigerator',
    enabled: false,
    price: 2000,
    defaultPrice: 2000,
    category: 'kitchen',
    priceRange: {
      min: 1400,
      max: 4300,
      notes: 'A 388-litre model costs about AED 1,950, a side-by-side about AED 4,300. Large premium models cost more.',
    },
  },
  {
    id: 'cooker',
    name: 'Cooker with Oven',
    enabled: false,
    price: 1500,
    defaultPrice: 1500,
    category: 'kitchen',
    priceRange: {
      min: 750,
      max: 2600,
      notes: '60 cm gas models cost about AED 750–1,650, ceramic electric models about AED 950–2,600.',
    },
  },
  {
    id: 'washing-machine',
    name: 'Washing Machine',
    enabled: false,
    price: 1500,
    defaultPrice: 1500,
    category: 'laundry',
    priceRange: {
      min: 450,
      max: 1550,
      notes: 'Twin tubs start at about AED 450. A 9 kg front loader costs about AED 1,300–1,550.',
    },
  },
  {
    id: 'dishwasher',
    name: 'Dishwasher',
    enabled: false,
    price: 1800,
    defaultPrice: 1800,
    category: 'kitchen',
    priceRange: {
      min: 1000,
      max: 3500,
      notes: 'Beko 13–14 place models cost about AED 1,000–1,500, Bosch 12 place models about AED 1,800–2,000.',
    },
  },
  {
    id: 'bed-double',
    name: 'Double Bed with Mattress',
    enabled: false,
    price: 1800,
    defaultPrice: 1800,
    category: 'bedroom',
    priceRange: {
      min: 1500,
      max: 3000,
      notes: 'Basic to mid-range options. Luxury beds can cost AED 10,000 or more.',
    },
  },
  {
    id: 'sofa',
    name: 'Sofa Set (3+2)',
    enabled: false,
    price: 3300,
    defaultPrice: 3300,
    category: 'living',
    priceRange: {
      min: 3300,
      max: 11000,
      notes: 'Two basic IKEA sofas start at about AED 3,300. Larger Home Centre sets cost about AED 10,000–11,000.',
    },
  },
  {
    id: 'dining-table',
    name: 'Dining Table Set (6 chairs)',
    enabled: false,
    price: 2800,
    defaultPrice: 2800,
    category: 'living',
    priceRange: {
      min: 1750,
      max: 3800,
      notes: 'Home Centre sets for six. Materials and design greatly influence the price.',
    },
  },
  {
    id: 'tv',
    name: 'Smart TV (55")',
    enabled: false,
    price: 1800,
    defaultPrice: 1800,
    category: 'living',
    priceRange: {
      min: 1250,
      max: 5000,
      notes: 'Samsung 4K models cost about AED 1,250–1,800. OLED models cost more.',
    },
  },
  {
    id: 'wardrobe',
    name: 'Wardrobe',
    enabled: false,
    price: 1200,
    defaultPrice: 1200,
    category: 'bedroom',
    priceRange: {
      min: 350,
      max: 3750,
      notes: 'IKEA wardrobes, from a basic 2-door to a fitted combination. Custom-built designs cost more.',
    },
  },
  {
    id: 'ac-unit',
    name: 'Additional AC Unit',
    enabled: false,
    price: 2500,
    defaultPrice: 2500,
    category: 'other',
    priceRange: {
      min: 1800,
      max: 3800,
      notes: 'Split unit with a standard installation. Long pipe runs and new wiring cost extra.',
    },
  },
  {
    id: 'microwave',
    name: 'Microwave Oven',
    enabled: false,
    price: 350,
    defaultPrice: 350,
    category: 'kitchen',
    priceRange: {
      min: 200,
      max: 750,
      notes: 'Basic 20-litre models cost about AED 200–300, convection models about AED 600–750.',
    },
  },
]

const idsIn = (...categories: ApplianceItem['category'][]) =>
  CATALOGUE.filter(({ category }) => categories.includes(category)).map(({ id }) => id)

const KITCHEN_AND_LAUNDRY_IDS = idsIn('kitchen', 'laundry')
// Not the extra AC unit, which most homes do not need
export const WHOLE_HOME_IDS = idsIn('kitchen', 'laundry', 'bedroom', 'living')

interface ApplianceEstimate {
  id: string
  name: string
  description: string
  applianceIds: string[]
}

export const APPLIANCE_ESTIMATES: ApplianceEstimate[] = [
  {
    id: 'furnished',
    name: 'Already furnished',
    description: 'Nothing to buy. Also fits if you bring your own things.',
    applianceIds: [],
  },
  {
    id: 'kitchen-laundry',
    name: 'Kitchen and laundry',
    description: 'Refrigerator, cooker with oven, dishwasher, microwave and washing machine.',
    applianceIds: KITCHEN_AND_LAUNDRY_IDS,
  },
  {
    id: 'whole-home',
    name: 'Whole home',
    description: 'Kitchen and laundry, plus one double bed, a wardrobe, sofas, a dining table and a TV.',
    applianceIds: WHOLE_HOME_IDS,
  },
]

/** Every change of the items goes through here, so the total always matches them. */
export function withTotal(items: ApplianceItem[]): AppliancesData {
  return { items, totalAmount: items.reduce((sum, item) => sum + (item.enabled ? item.price : 0), 0) }
}

/** Switches on exactly these items and keeps all prices, including the ones the visitor changed. */
export function switchOn(items: ApplianceItem[], ids: string[]): AppliancesData {
  return withTotal(items.map((item) => ({ ...item, enabled: ids.includes(item.id) })))
}

/** The full list at the default prices, with only these items switched on. */
export function startingAppliances(ids: string[]): AppliancesData {
  return switchOn(CATALOGUE, ids)
}

/**
 * The full list with saved choices and prices put back. Names, ranges and notes come from the catalogue.
 * A save can miss items: starting points up to 1.5 dropped the ones they did not use, and new ones get added here.
 * Those come back switched off, so the total stays the same.
 */
export function restoreAppliances(
  readSaved: (item: ApplianceItem) => Pick<ApplianceItem, 'enabled' | 'price'> | undefined,
): AppliancesData {
  return withTotal(CATALOGUE.map((item) => ({ ...item, ...readSaved(item) })))
}

/** The estimate whose items are exactly the ones switched on, or undefined for the visitor's own list. */
export function matchingEstimate(items: ApplianceItem[]) {
  return APPLIANCE_ESTIMATES.find(({ applianceIds }) =>
    items.every((item) => item.enabled === applianceIds.includes(item.id)),
  )
}
