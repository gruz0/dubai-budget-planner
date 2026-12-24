import { Baby, Heart, type LucideIcon, User, Users } from 'lucide-react'
import { clamp } from './utils'

// Types for budget calculation
export interface IncomeData {
  monthlyAmount: number
  currency: 'AED' | 'USD'
  exchangeRate: number
}

export interface RentData {
  annualRent: number
  rentStartDate: string
  numberOfCheques: number
  securityDeposit: {
    type: 'percentage' | 'fixed'
    value: number
  }
  ejari: {
    type: 'online' | 'centres'
  }
  housingFee: boolean
  area: string
  building: string
}

export interface BrokerData {
  type: 'percentage' | 'fixed'
  percentage: number
  fixedAmount: number
}

export interface UtilitiesData {
  dewa: {
    enabled: boolean
    deposit: number
    monthlyUsage: number
  }
  districtCooling: {
    enabled: boolean
    /** Refundable */
    deposit: number
    /** One-time and not refundable */
    activationFee: number
    monthlyAmount: number
  }
  internet: {
    enabled: boolean
    provider: string
    monthlyAmount: number
  }
  gas: {
    enabled: boolean
    deposit: number
    monthlyAmount: number
  }
}

export interface HouseholdData {
  adults: number
  children: number
  childrenAges: number[]
  nursery: boolean
}

export interface TransportData {
  type: 'none' | 'car' | 'public' | 'both'
  carRental: {
    category: string
    monthlyAmount: number
    salikCrossings: number
    fuelKmPerMonth: number
  }
  publicTransport: {
    zones: number
    monthlyAmount: number
  }
}

export interface FoodData {
  monthlyAmount: number
}

export interface CustomSpendingItem {
  id: string
  category: string
  monthlyAmount: number
  isCustom: boolean
}

export interface ExtrasData {
  mobilePhone: number
  gym: number
  streaming: number
  customSpending: CustomSpendingItem[]
}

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

export interface MovingServicesData {
  amount: number
}

export interface RelocationServicesData {
  planeTickets: {
    enabled: boolean
    adults: number
    adultCost: number
    children: number
    childrenCost: number
  }
  temporaryStay: {
    enabled: boolean
    nights: number
    costPerNight: number
  }
  airportTransfer: {
    enabled: boolean
    trips: number
    costPerTrip: number
  }
  visaMedicals: {
    enabled: boolean
    adults: number
    adultCost: number
    children: number
    childrenCost: number
  }
  pets: {
    enabled: boolean
    count: number
    costPerPet: number
  }
}

export interface PreferencesData {
  displayCurrency: 'AED' | 'USD'
  exchangeRate: number
  ignoreEmptyValues: boolean
  visibleSections: {
    household: boolean
    food: boolean
    extras: boolean
    moving: boolean
  }
}

// Simplified Sponsorship types
export interface SplitRule {
  type: 'percentage' | 'fixed'
  value: number // percentage 0-100, or fixed amount in AED
}

export interface SponsorshipConfig {
  enabled: boolean
  rentChequesFromSponsor?: number // how many cheques sponsor pays
  broker?: SplitRule
  securityDeposit?: SplitRule
  dewaDeposit?: SplitRule
  relocation?: SplitRule
}

export interface BudgetData {
  preferences: PreferencesData
  income: IncomeData
  rent: RentData
  broker: BrokerData
  appliances: AppliancesData
  utilities: UtilitiesData
  household: HouseholdData
  transport: TransportData
  food: FoodData
  extras: ExtrasData
  movingServices: MovingServicesData
  relocationServices: RelocationServicesData
  sponsorship?: SponsorshipConfig
}

export interface BudgetResults {
  upfront: {
    rentFirstCheque: number
    brokerFee: number
    dewaDeposit: number
    dewaConnection: number
    coolingDeposit: number
    coolingActivation: number
    gasDeposit: number
    ejari: number
    securityDeposit: number
    appliances: number
    movingServices: number
    relocationServices: number
    total: number
    youPay?: number
    sponsorPay?: number
  }
  monthly: {
    rent: number
    housingFee: number
    utilities: number
    schooling: number
    transport: number
    food: number
    extras: number
    total: number
    youPay?: number
    sponsorPay?: number
  }
  savings: {
    monthlyAmount: number
    savingsRate: number
  }
  /** The visitor's own cash out in the first month: up-front costs plus that month's bills */
  monthOneCash: number
  /** The visitor's own rent as a percentage of income; null without an income */
  rentShare: number | null
}

// Constants based on 2026 Dubai documentation
export const NURSERY_MAX_AGE = 4

// Sources for the prices: docs/price-sources.md
export const ASSUMPTIONS = {
  // Charged on the broker's commission, not on residential rent or deposits
  vatRate: 0.05,
  // Dubai Municipality charge on the annual rent, collected in monthly parts on the DEWA bill
  housingFeeRate: 0.05,
  dewa: {
    depositFlat: 2000,
    depositVilla: 4000,
    // Small meters are typical for flats, large ones for villas
    activationSmall: 125,
    activationLarge: 300,
    registrationFee: 10,
    knowledgeFee: 10,
    innovationFee: 10,
  },
  ejari: {
    // https://dubailand.gov.ae/en/eservices/register-renew-tenancy-contract/ (checked December 2026)
    // Dubai REST app or website
    online: 177.75, // AED 100 + 10 knowledge + 10 innovation + 55 service partner fee + 2.75 VAT
    // Real estate services trustee centres, in person
    centres: 220, // AED 100 + 10 knowledge + 10 innovation + 95 service partner fee + VAT
  },
  // Special 95 in December 2026. It moves every month: it was AED 4.04 in November
  fuelPricePerL: 3.16,
  fuelKmPerL: 15,
  // Peak tariff of AED 6 plus the 5% VAT added on 1 June 2026. Off-peak is AED 4.20
  salikPerCrossing: 6.3,
  schoolingBands: {
    nursery: { min: 2500, max: 5000 },
    primary: { min: 2000, max: 4500 },
    secondary: { min: 3000, max: 6000 },
  },
}

// When the figures above and the starting points were last checked. Update these with the figures
export const PRICES_CHECKED: string = 'December 2026'
export const FEES_CHECKED: string = 'December 2026'
export const FIGURES_CHECKED =
  PRICES_CHECKED === FEES_CHECKED
    ? `Prices and fees from ${PRICES_CHECKED}`
    : `Prices from ${PRICES_CHECKED}, fees from ${FEES_CHECKED}`

// Predefined budget templates for common scenarios
// Leases usually start on the first of a month, so default to the first day of the next one
export function defaultRentStartDate(now: Date = new Date()): string {
  const start = new Date(now.getFullYear(), now.getMonth() + 1, 1)
  return `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}-01`
}

export interface BudgetTemplate {
  id: string
  name: string
  description: string
  icon: LucideIcon
  /** Monthly bill for the home size. Kept out of `data`, where it would replace all of the visitor's utilities */
  dewaMonthlyUsage: number
  data: Partial<Omit<BudgetData, 'utilities'>>
}

export const BUDGET_TEMPLATES: BudgetTemplate[] = [
  {
    id: 'solo-unfurnished',
    name: 'Solo Professional',
    description: 'Single person, unfurnished apartment',
    icon: User,
    dewaMonthlyUsage: 600,
    data: {
      income: {
        monthlyAmount: 15000,
        currency: 'AED',
        exchangeRate: 3.67,
      },
      rent: {
        annualRent: 60000,
        rentStartDate: defaultRentStartDate(),
        numberOfCheques: 4,
        securityDeposit: {
          type: 'percentage',
          value: 5,
        },
        ejari: {
          type: 'online',
        },
        housingFee: true,
        area: '',
        building: '',
      },
      household: {
        adults: 1,
        children: 0,
        childrenAges: [],
        nursery: false,
      },
      transport: {
        type: 'car',
        carRental: {
          category: 'sedan',
          monthlyAmount: 2000,
          salikCrossings: 15,
          fuelKmPerMonth: 1200,
        },
        publicTransport: {
          zones: 1,
          monthlyAmount: 140,
        },
      },
      food: {
        monthlyAmount: 1200,
      },
      extras: {
        mobilePhone: 150,
        gym: 200,
        streaming: 100,
        customSpending: [],
      },
      appliances: {
        items: [
          {
            id: 'fridge',
            name: 'Refrigerator',
            enabled: true,
            price: 2000,
            defaultPrice: 2000,
            category: 'kitchen',
            priceRange: {
              min: 1400,
              max: 4300,
              notes:
                'A 388-litre model costs about AED 1,950, a side-by-side about AED 4,300. Large premium models cost more.',
            },
          },
          {
            id: 'washing-machine',
            name: 'Washing Machine',
            enabled: true,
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
            id: 'bed-double',
            name: 'Double Bed with Mattress',
            enabled: true,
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
            id: 'tv',
            name: 'Smart TV (55")',
            enabled: true,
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
            id: 'microwave',
            name: 'Microwave Oven',
            enabled: true,
            price: 350,
            defaultPrice: 350,
            category: 'kitchen',
            priceRange: {
              min: 200,
              max: 750,
              notes: 'Basic 20-litre models cost about AED 200–300, convection models about AED 600–750.',
            },
          },
        ],
        totalAmount: 0,
      },
    },
  },
  {
    id: 'couple-unfurnished',
    name: 'Couple',
    description: 'Two adults, unfurnished apartment',
    icon: Heart,
    dewaMonthlyUsage: 600,
    data: {
      income: {
        monthlyAmount: 20000,
        currency: 'AED',
        exchangeRate: 3.67,
      },
      rent: {
        annualRent: 85000,
        rentStartDate: defaultRentStartDate(),
        numberOfCheques: 4,
        securityDeposit: {
          type: 'percentage',
          value: 5,
        },
        ejari: {
          type: 'online',
        },
        housingFee: true,
        area: '',
        building: '',
      },
      household: {
        adults: 2,
        children: 0,
        childrenAges: [],
        nursery: false,
      },
      transport: {
        type: 'car',
        carRental: {
          category: 'suv',
          monthlyAmount: 2700,
          salikCrossings: 25,
          fuelKmPerMonth: 1800,
        },
        publicTransport: {
          zones: 1,
          monthlyAmount: 140,
        },
      },
      food: {
        monthlyAmount: 2200,
      },
      extras: {
        mobilePhone: 300,
        gym: 400,
        streaming: 150,
        customSpending: [],
      },
      appliances: {
        items: [
          {
            id: 'fridge',
            name: 'Refrigerator',
            enabled: true,
            price: 2000,
            defaultPrice: 2000,
            category: 'kitchen',
            priceRange: {
              min: 1400,
              max: 4300,
              notes:
                'A 388-litre model costs about AED 1,950, a side-by-side about AED 4,300. Large premium models cost more.',
            },
          },
          {
            id: 'washing-machine',
            name: 'Washing Machine',
            enabled: true,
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
            enabled: true,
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
            enabled: true,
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
            enabled: true,
            price: 3300,
            defaultPrice: 3300,
            category: 'living',
            priceRange: {
              min: 3300,
              max: 11000,
              notes:
                'Two basic IKEA sofas start at about AED 3,300. Larger Home Centre sets cost about AED 10,000–11,000.',
            },
          },
          {
            id: 'dining-table',
            name: 'Dining Table Set (6 chairs)',
            enabled: true,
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
            enabled: true,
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
            enabled: true,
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
            id: 'microwave',
            name: 'Microwave Oven',
            enabled: true,
            price: 350,
            defaultPrice: 350,
            category: 'kitchen',
            priceRange: {
              min: 200,
              max: 750,
              notes: 'Basic 20-litre models cost about AED 200–300, convection models about AED 600–750.',
            },
          },
        ],
        totalAmount: 0,
      },
    },
  },
  {
    id: 'family-2children',
    name: 'Family of 4',
    description: 'Two adults, 2 children, furnished apartment',
    icon: Users,
    dewaMonthlyUsage: 950,
    data: {
      income: {
        monthlyAmount: 30000,
        currency: 'AED',
        exchangeRate: 3.67,
      },
      rent: {
        annualRent: 120000,
        rentStartDate: defaultRentStartDate(),
        numberOfCheques: 4,
        securityDeposit: {
          type: 'percentage',
          value: 5,
        },
        ejari: {
          type: 'online',
        },
        housingFee: true,
        area: '',
        building: '',
      },
      household: {
        adults: 2,
        children: 2,
        childrenAges: [5, 8],
        nursery: false,
      },
      transport: {
        type: 'car',
        carRental: {
          category: 'suv',
          monthlyAmount: 2700,
          salikCrossings: 40,
          fuelKmPerMonth: 2500,
        },
        publicTransport: {
          zones: 2,
          monthlyAmount: 230,
        },
      },
      food: {
        monthlyAmount: 3500,
      },
      extras: {
        mobilePhone: 300,
        gym: 400,
        streaming: 200,
        customSpending: [
          {
            id: 'school-activities',
            category: 'School Activities',
            monthlyAmount: 800,
            isCustom: true,
          },
          {
            id: 'family-entertainment',
            category: 'Family Entertainment',
            monthlyAmount: 600,
            isCustom: true,
          },
        ],
      },
      appliances: {
        items: [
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
              notes:
                'A 388-litre model costs about AED 1,950, a side-by-side about AED 4,300. Large premium models cost more.',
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
              notes:
                'Two basic IKEA sofas start at about AED 3,300. Larger Home Centre sets cost about AED 10,000–11,000.',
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
        ],
        totalAmount: 0,
      },
    },
  },
  {
    id: 'family-young-children',
    name: 'Young Family',
    description: 'Two adults, 1 toddler in nursery',
    icon: Baby,
    dewaMonthlyUsage: 950,
    data: {
      income: {
        monthlyAmount: 25000,
        currency: 'AED',
        exchangeRate: 3.67,
      },
      rent: {
        annualRent: 95000,
        rentStartDate: defaultRentStartDate(),
        numberOfCheques: 4,
        securityDeposit: {
          type: 'percentage',
          value: 5,
        },
        ejari: {
          type: 'online',
        },
        housingFee: true,
        area: '',
        building: '',
      },
      household: {
        adults: 2,
        children: 1,
        childrenAges: [2],
        nursery: true,
      },
      transport: {
        type: 'car',
        carRental: {
          category: 'suv',
          monthlyAmount: 2700,
          salikCrossings: 30,
          fuelKmPerMonth: 2000,
        },
        publicTransport: {
          zones: 1,
          monthlyAmount: 140,
        },
      },
      food: {
        monthlyAmount: 2800,
      },
      extras: {
        mobilePhone: 300,
        gym: 200,
        streaming: 150,
        customSpending: [
          {
            id: 'baby-supplies',
            category: 'Baby Supplies',
            monthlyAmount: 500,
            isCustom: true,
          },
          {
            id: 'family-activities',
            category: 'Family Activities',
            monthlyAmount: 400,
            isCustom: true,
          },
        ],
      },
      appliances: {
        items: [
          {
            id: 'fridge',
            name: 'Refrigerator',
            enabled: true,
            price: 2000,
            defaultPrice: 2000,
            category: 'kitchen',
            priceRange: {
              min: 1400,
              max: 4300,
              notes:
                'A 388-litre model costs about AED 1,950, a side-by-side about AED 4,300. Large premium models cost more.',
            },
          },
          {
            id: 'washing-machine',
            name: 'Washing Machine',
            enabled: true,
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
            enabled: true,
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
            enabled: true,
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
            enabled: true,
            price: 3300,
            defaultPrice: 3300,
            category: 'living',
            priceRange: {
              min: 3300,
              max: 11000,
              notes:
                'Two basic IKEA sofas start at about AED 3,300. Larger Home Centre sets cost about AED 10,000–11,000.',
            },
          },
          {
            id: 'dining-table',
            name: 'Dining Table Set (6 chairs)',
            enabled: true,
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
            enabled: true,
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
            enabled: true,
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
            id: 'microwave',
            name: 'Microwave Oven',
            enabled: true,
            price: 350,
            defaultPrice: 350,
            category: 'kitchen',
            priceRange: {
              min: 200,
              max: 750,
              notes: 'Basic 20-litre models cost about AED 200–300, convection models about AED 600–750.',
            },
          },
        ],
        totalAmount: 0,
      },
    },
  },
]

/** Fills the budget with a starting point. Whatever the starting point does not cover stays as it was. */
export function fillFromTemplate(budget: BudgetData, { data, dewaMonthlyUsage }: BudgetTemplate): BudgetData {
  const { visibleSections } = budget.preferences
  const { items } = data.appliances ?? budget.appliances

  return {
    ...budget,
    ...data,
    appliances: { items, totalAmount: items.reduce((sum, item) => sum + (item.enabled ? item.price : 0), 0) },
    utilities: { ...budget.utilities, dewa: { ...budget.utilities.dewa, monthlyUsage: dewaMonthlyUsage } },
    preferences: {
      ...budget.preferences,
      visibleSections: {
        ...visibleSections,
        household:
          visibleSections.household || (data.household?.children ?? 0) > 0 || (data.household?.adults ?? 0) > 1,
        food: visibleSections.food || (data.food?.monthlyAmount ?? 0) > 0,
        extras: visibleSections.extras || !!(data.extras?.mobilePhone || data.extras?.gym || data.extras?.streaming),
        moving: visibleSections.moving || !!data.movingServices,
      },
    },
  }
}

// Simplified sponsorship helper function
function applySplitRule(amount: number, rule: SplitRule | undefined): { youPay: number; sponsorPay: number } {
  if (!rule || amount === 0) {
    return { youPay: amount, sponsorPay: 0 }
  }

  let sponsorPay = 0
  if (rule.type === 'percentage') {
    sponsorPay = Math.round((amount * clamp(rule.value, 0, 100)) / 100)
  } else {
    // fixed amount
    sponsorPay = clamp(rule.value, 0, amount) // can't pay more than total
  }

  const youPay = amount - sponsorPay

  return { youPay, sponsorPay }
}

/** What the tenant pays the broker. VAT is added to a percentage; a fixed amount is taken as the final price. */
export function calculateBrokerFee(broker: BrokerData, annualRent: number): number {
  return Math.round(
    broker.type === 'percentage'
      ? annualRent * (clamp(broker.percentage, 0, 100) / 100) * (1 + ASSUMPTIONS.vatRate)
      : broker.fixedAmount,
  )
}

/** The housing fee for one month, whether or not the budget includes it. */
export function calculateHousingFee(annualRent: number): number {
  return Math.round((annualRent * ASSUMPTIONS.housingFeeRate) / 12)
}

/** One-time DEWA activation and admin fees. The deposit tells a villa from a flat. */
function calculateDewaConnection(deposit: number): number {
  const { depositVilla, activationSmall, activationLarge, registrationFee, knowledgeFee, innovationFee } =
    ASSUMPTIONS.dewa
  const activation = deposit >= depositVilla ? activationLarge : activationSmall
  return activation + registrationFee + knowledgeFee + innovationFee
}

export function calculateBudget(data: BudgetData): BudgetResults {
  // Convert income to AED if needed
  const monthlyIncomeAED =
    data.income.currency === 'USD' ? data.income.monthlyAmount * data.income.exchangeRate : data.income.monthlyAmount

  const sponsorshipEnabled = data.sponsorship?.enabled || false

  // Calculate upfront costs
  const rentFirstCheque = Math.round(data.rent.annualRent / data.rent.numberOfCheques)
  const brokerFee = calculateBrokerFee(data.broker, data.rent.annualRent)
  const dewaDeposit = data.utilities.dewa.enabled ? Math.round(data.utilities.dewa.deposit) : 0
  const dewaConnection = data.utilities.dewa.enabled ? calculateDewaConnection(data.utilities.dewa.deposit) : 0
  const coolingDeposit = data.utilities.districtCooling.enabled ? Math.round(data.utilities.districtCooling.deposit) : 0
  const coolingActivation = data.utilities.districtCooling.enabled
    ? Math.round(data.utilities.districtCooling.activationFee)
    : 0
  const gasDeposit = data.utilities.gas.enabled ? Math.round(data.utilities.gas.deposit) : 0
  const ejari = Math.round(ASSUMPTIONS.ejari[data.rent.ejari.type])
  const securityDeposit = Math.round(
    data.rent.securityDeposit.type === 'percentage'
      ? data.rent.annualRent * (clamp(data.rent.securityDeposit.value, 0, 100) / 100)
      : data.rent.securityDeposit.value,
  )
  const appliances = Math.round(data.appliances.totalAmount)
  const movingServices = Math.round(data.movingServices.amount)

  // Calculate individual relocation service items
  const planeTickets = data.relocationServices.planeTickets.enabled
    ? Math.round(
        data.relocationServices.planeTickets.adults * data.relocationServices.planeTickets.adultCost +
          data.relocationServices.planeTickets.children * data.relocationServices.planeTickets.childrenCost,
      )
    : 0
  const hotelStay = data.relocationServices.temporaryStay.enabled
    ? Math.round(data.relocationServices.temporaryStay.nights * data.relocationServices.temporaryStay.costPerNight)
    : 0
  const airportTaxi = data.relocationServices.airportTransfer.enabled
    ? Math.round(data.relocationServices.airportTransfer.trips * data.relocationServices.airportTransfer.costPerTrip)
    : 0
  const visaMedicals = data.relocationServices.visaMedicals.enabled
    ? Math.round(
        data.relocationServices.visaMedicals.adults * data.relocationServices.visaMedicals.adultCost +
          data.relocationServices.visaMedicals.children * data.relocationServices.visaMedicals.childrenCost,
      )
    : 0
  const petTransport = data.relocationServices.pets.enabled
    ? Math.round(data.relocationServices.pets.count * data.relocationServices.pets.costPerPet)
    : 0

  const relocationServices = planeTickets + hotelStay + airportTaxi + visaMedicals + petTransport

  // Apply simplified sponsorship splits
  const brokerSplit = sponsorshipEnabled
    ? applySplitRule(brokerFee, data.sponsorship?.broker)
    : { youPay: brokerFee, sponsorPay: 0 }
  const securitySplit = sponsorshipEnabled
    ? applySplitRule(securityDeposit, data.sponsorship?.securityDeposit)
    : { youPay: securityDeposit, sponsorPay: 0 }
  const dewaSplit = sponsorshipEnabled
    ? applySplitRule(dewaDeposit, data.sponsorship?.dewaDeposit)
    : { youPay: dewaDeposit, sponsorPay: 0 }
  const relocationSplit = sponsorshipEnabled
    ? applySplitRule(relocationServices, data.sponsorship?.relocation)
    : { youPay: relocationServices, sponsorPay: 0 }

  // Handle rent cheques sponsorship
  const chequesFromSponsor = sponsorshipEnabled
    ? clamp(data.sponsorship?.rentChequesFromSponsor || 0, 0, data.rent.numberOfCheques)
    : 0
  const firstPaymentSplit = {
    youPay: chequesFromSponsor > 0 ? 0 : rentFirstCheque,
    sponsorPay: chequesFromSponsor > 0 ? rentFirstCheque : 0,
  }

  // Calculate upfront totals
  const upfrontTotal =
    rentFirstCheque +
    brokerFee +
    dewaDeposit +
    dewaConnection +
    coolingDeposit +
    coolingActivation +
    gasDeposit +
    ejari +
    securityDeposit +
    appliances +
    movingServices +
    relocationServices

  const upfrontYouPay = sponsorshipEnabled
    ? firstPaymentSplit.youPay +
      brokerSplit.youPay +
      securitySplit.youPay +
      dewaSplit.youPay +
      relocationSplit.youPay +
      dewaConnection +
      coolingDeposit +
      coolingActivation +
      gasDeposit +
      ejari +
      appliances +
      movingServices
    : upfrontTotal

  const upfrontSponsorPay = sponsorshipEnabled
    ? firstPaymentSplit.sponsorPay +
      brokerSplit.sponsorPay +
      securitySplit.sponsorPay +
      dewaSplit.sponsorPay +
      relocationSplit.sponsorPay
    : 0

  // Calculate monthly costs
  const monthlyRent = Math.round(data.rent.annualRent / 12)

  // Calculate monthly rent split based on cheques from sponsor
  // If sponsor pays X cheques out of N, they cover X/N of the year
  const rentSponsorPortion =
    sponsorshipEnabled && chequesFromSponsor > 0 ? chequesFromSponsor / data.rent.numberOfCheques : 0

  const monthlyRentSponsorPay = Math.round(monthlyRent * rentSponsorPortion)
  const monthlyRentYouPay = monthlyRent - monthlyRentSponsorPay

  const monthlyHousingFee = data.rent.housingFee ? calculateHousingFee(data.rent.annualRent) : 0

  // Utilities
  let monthlyUtilities = 0
  if (data.utilities.dewa.enabled) {
    monthlyUtilities += data.utilities.dewa.monthlyUsage
  }
  if (data.utilities.districtCooling.enabled) {
    monthlyUtilities += data.utilities.districtCooling.monthlyAmount
  }
  if (data.utilities.internet.enabled) {
    monthlyUtilities += data.utilities.internet.monthlyAmount
  }
  if (data.utilities.gas.enabled) {
    monthlyUtilities += data.utilities.gas.monthlyAmount
  }
  monthlyUtilities = Math.round(monthlyUtilities)

  // Schooling
  let monthlySchooling = 0
  data.household.childrenAges.forEach((age) => {
    if (age <= NURSERY_MAX_AGE) {
      // Not every young child goes to a nursery, so the fee is opt-in, once per child
      if (data.household.nursery) monthlySchooling += ASSUMPTIONS.schoolingBands.nursery.min
    } else if (age <= 11) {
      monthlySchooling += ASSUMPTIONS.schoolingBands.primary.min
    } else if (age <= 17) {
      monthlySchooling += ASSUMPTIONS.schoolingBands.secondary.min
    }
  })
  monthlySchooling = Math.round(monthlySchooling)

  // Transport
  let monthlyTransport = 0
  if (data.transport.type === 'car' || data.transport.type === 'both') {
    monthlyTransport += data.transport.carRental.monthlyAmount
    // Add fuel costs
    const fuelCost = (data.transport.carRental.fuelKmPerMonth / ASSUMPTIONS.fuelKmPerL) * ASSUMPTIONS.fuelPricePerL
    monthlyTransport += fuelCost
    // Add Salik
    const salikCost = data.transport.carRental.salikCrossings * ASSUMPTIONS.salikPerCrossing
    monthlyTransport += salikCost
  }
  if (data.transport.type === 'public' || data.transport.type === 'both') {
    monthlyTransport += data.transport.publicTransport.monthlyAmount
  }
  monthlyTransport = Math.round(monthlyTransport)

  // Food and extras
  const monthlyFood = Math.round(data.food.monthlyAmount)
  const customSpendingTotal = data.extras.customSpending.reduce((total, item) => total + item.monthlyAmount, 0)
  const mobilePhone = Math.round(data.extras.mobilePhone)
  const monthlyExtras = Math.round(mobilePhone + data.extras.gym + data.extras.streaming + customSpendingTotal)

  // No sponsorship tracking for mobile phone in simplified version

  const monthlyBills =
    monthlyHousingFee + monthlyUtilities + monthlySchooling + monthlyTransport + monthlyFood + monthlyExtras
  const monthlyTotal = monthlyRent + monthlyBills

  const monthlyYouPay = sponsorshipEnabled ? monthlyRentYouPay + monthlyBills : monthlyTotal

  const monthlySponsorPay = sponsorshipEnabled ? monthlyRentSponsorPay : 0

  // Calculate savings
  const effectiveMonthlyTotal = sponsorshipEnabled ? monthlyYouPay : monthlyTotal
  const monthlySavings = monthlyIncomeAED - effectiveMonthlyTotal
  const savingsRate = monthlyIncomeAED > 0 ? (monthlySavings / monthlyIncomeAED) * 100 : 0

  // The first cheque is already in the up-front costs, so the first month adds only the bills
  const monthOneCash = Math.round(upfrontYouPay + monthlyBills)
  const rentShare = monthlyIncomeAED > 0 ? (monthlyRentYouPay / monthlyIncomeAED) * 100 : null

  return {
    upfront: {
      rentFirstCheque,
      brokerFee,
      dewaDeposit,
      dewaConnection,
      coolingDeposit,
      coolingActivation,
      gasDeposit,
      ejari,
      securityDeposit,
      appliances,
      movingServices,
      relocationServices,
      total: Math.round(upfrontTotal),
      youPay: sponsorshipEnabled ? Math.round(upfrontYouPay) : undefined,
      sponsorPay: sponsorshipEnabled ? Math.round(upfrontSponsorPay) : undefined,
    },
    monthly: {
      rent: monthlyRent,
      housingFee: monthlyHousingFee,
      utilities: monthlyUtilities,
      schooling: monthlySchooling,
      transport: monthlyTransport,
      food: monthlyFood,
      extras: monthlyExtras,
      total: Math.round(monthlyTotal),
      youPay: sponsorshipEnabled ? Math.round(monthlyYouPay) : undefined,
      sponsorPay: sponsorshipEnabled ? Math.round(monthlySponsorPay) : undefined,
    },
    savings: {
      monthlyAmount: Math.round(monthlySavings),
      savingsRate,
    },
    monthOneCash,
    rentShare,
  }
}

/** The same choices as the Number of Cheques field, so that no row comes or goes with the selection. */
const CHEQUE_COUNTS = [1, 2, 3, 4, 6, 12]

export interface ChequeOption {
  cheques: number
  chequeAmount: number
  /** The visitor's own part, so that it adds up with monthOneCash */
  upfront: number
  /** What the sponsor adds on top of `upfront` */
  sponsorPays: number
  monthOneCash: number
}

/** The same budget paid in different numbers of cheques; empty when there is nothing fair to compare. */
export function compareCheques(data: BudgetData): ChequeOption[] {
  // "2 cheques from the sponsor" is half a year out of 4 but a whole year out of 2, so the rows would not match
  const sponsorPaysRent = data.sponsorship?.enabled && (data.sponsorship.rentChequesFromSponsor ?? 0) > 0
  if (sponsorPaysRent || !(data.rent.annualRent > 0)) return []

  return CHEQUE_COUNTS.map((cheques) => {
    const { upfront, monthOneCash } = calculateBudget({ ...data, rent: { ...data.rent, numberOfCheques: cheques } })
    return {
      cheques,
      chequeAmount: upfront.rentFirstCheque,
      upfront: upfront.youPay ?? upfront.total,
      sponsorPays: upfront.sponsorPay ?? 0,
      monthOneCash,
    }
  })
}

/** Rule of thumb, not an official limit: above this share of income the rent gets a note. */
export const HIGH_RENT_SHARE = 40

export type SavingsLevel = 'negative' | 'low' | 'moderate' | 'good'

export function getSavingsLevel({ monthlyAmount, savingsRate }: BudgetResults['savings']): SavingsLevel {
  if (monthlyAmount < 0) return 'negative'
  if (savingsRate < 10) return 'low'
  return savingsRate < 20 ? 'moderate' : 'good'
}

// Helper functions for form defaults
export function getPublicTransportCost(zones: number): number {
  const costs = { 1: 140, 2: 230, 3: 350 }
  return costs[zones as keyof typeof costs] || 140
}

// Sponsorship presets removed in simplified version
