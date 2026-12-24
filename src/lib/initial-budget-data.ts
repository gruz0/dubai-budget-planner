import { type ApplianceItem, type BudgetData, defaultRentStartDate } from './budget-calculator'

const DEFAULT_APPLIANCES: ApplianceItem[] = [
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

export const initialBudgetData: BudgetData = {
  preferences: {
    displayCurrency: 'AED',
    exchangeRate: 3.67,
    ignoreEmptyValues: true,
    visibleSections: {
      household: false,
      food: false,
      extras: false,
      moving: false,
    },
  },
  income: {
    monthlyAmount: 15000,
    currency: 'AED',
    exchangeRate: 3.67,
  },
  sponsorship: {
    enabled: false,
  },
  rent: {
    annualRent: 80000,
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
    // TODO: Add area and building
    area: '',
    building: '',
  },
  broker: {
    type: 'percentage',
    percentage: 5,
    fixedAmount: 0,
  },
  appliances: {
    items: DEFAULT_APPLIANCES,
    totalAmount: 0,
  },
  utilities: {
    dewa: {
      enabled: true,
      deposit: 2000,
      monthlyUsage: 600,
    },
    districtCooling: {
      enabled: false,
      // Eight months of the capacity charge, for 4 tons at AED 750 per ton a year
      // https://www.emicool.com/faq and https://aquacool.me/faqs/ (checked December 2026)
      deposit: 2000,
      activationFee: 210, // AED 200 + VAT at Emicool and AquaCool
      monthlyAmount: 400,
    },
    internet: {
      enabled: false,
      provider: 'du',
      monthlyAmount: 410, // du Home Starter, AED 389 + VAT
    },
    gas: {
      enabled: false,
      deposit: 750,
      monthlyAmount: 30,
    },
  },
  household: {
    adults: 1,
    children: 0,
    childrenAges: [],
    nursery: false,
  },
  transport: {
    type: 'none',
    carRental: {
      category: 'sedan',
      monthlyAmount: 2000,
      salikCrossings: 20,
      fuelKmPerMonth: 1500,
    },
    publicTransport: {
      zones: 1,
      monthlyAmount: 140,
    },
  },
  food: {
    monthlyAmount: 0,
  },
  extras: {
    mobilePhone: 0,
    gym: 0,
    streaming: 0,
    customSpending: [],
  },
  movingServices: {
    amount: 0,
  },
  relocationServices: {
    planeTickets: {
      enabled: false,
      adults: 2,
      adultCost: 2500,
      children: 0,
      childrenCost: 2000,
    },
    temporaryStay: {
      enabled: false,
      nights: 7,
      costPerNight: 470,
    },
    airportTransfer: {
      enabled: false,
      trips: 2,
      costPerTrip: 100,
    },
    visaMedicals: {
      enabled: false,
      adults: 2,
      adultCost: 4500,
      children: 0,
      childrenCost: 3000,
    },
    pets: {
      enabled: false,
      count: 0,
      costPerPet: 10000,
    },
  },
}
