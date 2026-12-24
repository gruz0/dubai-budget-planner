import { startingAppliances } from './appliances'
import { type BudgetData, defaultRentStartDate } from './budget-calculator'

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
  appliances: startingAppliances([]),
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
