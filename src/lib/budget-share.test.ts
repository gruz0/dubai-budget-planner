import { afterEach, describe, expect, it, vi } from 'vitest'
import { startingAppliances } from './appliances'
import { BUDGET_TEMPLATES, type BudgetData, calculateBudget, fillFromTemplate } from './budget-calculator'
import {
  createBudgetFile,
  createShareLink,
  decodeBudget,
  encodeBudget,
  readBudgetFile,
  takeSharedCode,
} from './budget-share'
import { initialBudgetData } from './initial-budget-data'
import { generatePrintHTML } from './print-report'

const share = async (data: BudgetData, includeIncome = true) =>
  decodeBudget(await encodeBudget(data, { includeIncome }))

// Packs any value the way encodeBudget does, to stand in for a crafted link
async function craft(value: unknown) {
  const stream = new Blob([JSON.stringify(value)]).stream().pipeThrough(new CompressionStream('deflate'))
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer())
  return `1.${btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '')}`
}

function stubLocation(address: string) {
  const { origin, pathname, search, hash } = new URL(address)
  const replaceState = vi.fn()
  vi.stubGlobal('window', { location: { origin, pathname, search, hash }, history: { state: null, replaceState } })
  return replaceState
}

afterEach(() => vi.unstubAllGlobals())

describe('sharing a budget', () => {
  it.each(BUDGET_TEMPLATES)('gives the same totals for $id', async (template) => {
    const original = fillFromTemplate(initialBudgetData, template)
    const shared = await share(original)

    expect(shared && calculateBudget(shared)).toEqual(calculateBudget(original))
    expect(shared?.appliances.items.map(({ id, enabled, price }) => ({ id, enabled, price }))).toEqual(
      original.appliances.items.map(({ id, enabled, price }) => ({ id, enabled, price })),
    )
    expect(shared?.household).toEqual(original.household)
    expect(shared?.transport).toEqual(original.transport)
  })

  it('keeps every field of a budget with sponsorship and custom spending', async () => {
    const budget: BudgetData = {
      ...initialBudgetData,
      preferences: { ...initialBudgetData.preferences, displayCurrency: 'USD', ignoreEmptyValues: false },
      rent: { ...initialBudgetData.rent, rentStartDate: '2027-02-28', numberOfCheques: 12, housingFee: false },
      extras: {
        ...initialBudgetData.extras,
        customSpending: [{ id: 'shared-0', category: 'Кофе ☕ & <b>', monthlyAmount: 350.5, isCustom: true }],
      },
      sponsorship: { enabled: true, rentChequesFromSponsor: 3, broker: { type: 'fixed', value: 2000 } },
    }

    expect(await share(budget)).toEqual(budget)
  })

  it.each(['economy', 'sedan', 'suv', 'luxury'])('keeps the %s car category', async (category) => {
    const { transport } = initialBudgetData
    const budget = {
      ...initialBudgetData,
      transport: { ...transport, carRental: { ...transport.carRental, category } },
    }

    expect((await share(budget))?.transport.carRental.category).toBe(category)
  })

  it('leaves the income out unless asked, without putting a default in its place', async () => {
    const budget = { ...initialBudgetData, income: { ...initialBudgetData.income, monthlyAmount: 43210 } }
    const shared = await share(budget, false)

    expect(shared?.income.monthlyAmount).toBe(0)
    expect(shared?.rent).toEqual(budget.rent)
    expect((await share(budget))?.income.monthlyAmount).toBe(43210)
  })

  it('opens a link with punctuation stuck to its end', async () => {
    const code = await encodeBudget(initialBudgetData, { includeIncome: true })

    expect(await decodeBudget(`${code}.`)).toEqual(initialBudgetData)
  })
})

describe('opening a link that cannot be trusted', () => {
  it('rejects damaged, foreign and unknown-version codes', async () => {
    const code = await encodeBudget(initialBudgetData, { includeIncome: true })
    const middle = Math.floor(code.length / 2)
    const altered = `${code.slice(0, middle)}${code[middle] === 'A' ? 'B' : 'A'}${code.slice(middle + 1)}`

    for (const broken of [
      '',
      '1.',
      '1.!!!',
      '1.abcd',
      code.slice(0, -20),
      altered,
      code.replace(/^1/, '2'),
      `1.${'A'.repeat(50_000)}`,
      await craft(null),
      await craft([]),
      await craft({ hello: 'world' }),
    ]) {
      expect(await decodeBudget(broken)).toBeNull()
    }
  })

  it('replaces values of the wrong type or outside the allowed set', async () => {
    const attack = '<img src=x onerror=alert(1)>'
    const shared = await decodeBudget(
      await craft({
        preferences: { displayCurrency: attack, exchangeRate: 0, visibleSections: null },
        income: { currency: attack, monthlyAmount: attack },
        rent: {
          annualRent: attack,
          numberOfCheques: 0,
          rentStartDate: '2027-02-31',
          ejari: null,
          area: attack,
          building: attack,
        },
        household: { adults: -5, children: 1e9, childrenAges: [attack, 7] },
        transport: { type: attack },
        food: { monthlyAmount: -100 },
        extras: { customSpending: [null, { category: 5, monthlyAmount: attack }] },
        appliances: [['fridge', 1, attack], ['made-up', 1, 5], 'junk'],
      }),
    )
    if (!shared) throw new Error('The budget was rejected')

    expect(shared.preferences).toEqual({ ...initialBudgetData.preferences, exchangeRate: 0.01 })
    expect(shared.income).toEqual({ ...initialBudgetData.income, monthlyAmount: 0 })
    expect(shared.rent).toEqual(initialBudgetData.rent)
    expect(shared.household).toMatchObject({ adults: 1, children: 20, childrenAges: [5, 7] })
    expect(shared.transport.type).toBe('none')
    expect(shared.food.monthlyAmount).toBe(0)
    expect(shared.extras.customSpending).toEqual([
      { id: 'shared-0', category: 'Other', monthlyAmount: 0, isCustom: false },
    ])
    expect(shared.appliances).toEqual(startingAppliances(['fridge']))
    expect(generatePrintHTML(shared, calculateBudget(shared))).not.toContain('<img')
  })
})

describe('a budget shared before every starting point had the full appliance list', () => {
  it('gets the missing items back, switched off, with the same total', async () => {
    const shared = await decodeBudget(
      await craft({
        rent: initialBudgetData.rent,
        appliances: [
          ['fridge', 1, 1700],
          ['tv', 0, 900],
        ],
      }),
    )

    expect(shared?.appliances.items).toHaveLength(initialBudgetData.appliances.items.length)
    expect(shared?.appliances.items.filter((item) => item.enabled).map(({ id }) => id)).toEqual(['fridge'])
    expect(shared?.appliances.items.find(({ id }) => id === 'tv')?.price).toBe(900)
    expect(shared?.appliances.totalAmount).toBe(1700)
  })
})

describe('a budget file', () => {
  it('restores the budget with its income', async () => {
    const budget = { ...initialBudgetData, income: { ...initialBudgetData.income, monthlyAmount: 43210 } }

    expect(await readBudgetFile(createBudgetFile(budget))).toEqual(budget)
  })

  it('rejects files that are not a budget', async () => {
    const budget = JSON.parse(await createBudgetFile(initialBudgetData).text())

    for (const content of [
      '',
      '{not json',
      '[]',
      JSON.stringify({ ...budget, app: 'something-else' }),
      JSON.stringify({ ...budget, version: 2 }),
      JSON.stringify({ ...budget, budget: null }),
      JSON.stringify({ ...budget, padding: 'x'.repeat(100_000) }),
    ]) {
      expect(await readBudgetFile(new Blob([content]))).toBeNull()
    }
  })

  it('checks the fields of an edited file', async () => {
    const content = JSON.parse(await createBudgetFile(initialBudgetData).text())
    content.budget.rent.numberOfCheques = 0
    content.budget.income.currency = '<b>'

    expect(await readBudgetFile(new Blob([JSON.stringify(content)]))).toEqual(initialBudgetData)
  })
})

describe('the address of a shared link', () => {
  it('round-trips through the address and is removed from it', async () => {
    stubLocation('https://gruz0.github.io/dubai-budget-planner/?template=solo-unfurnished')
    const link = await createShareLink(initialBudgetData, { includeIncome: true })
    expect(link).toMatch(/^https:\/\/gruz0\.github\.io\/dubai-budget-planner\/#b=1\.[\w-]+$/)
    expect(link.length).toBeLessThan(2000)

    const replaceState = stubLocation(link)
    expect(await decodeBudget(takeSharedCode() ?? '')).toEqual(initialBudgetData)
    expect(replaceState).toHaveBeenCalledWith(null, '', '/dubai-budget-planner/')
  })

  it('leaves other addresses alone', () => {
    const replaceState = stubLocation('https://gruz0.github.io/dubai-budget-planner/#insights-section')

    expect(takeSharedCode()).toBeNull()
    expect(replaceState).not.toHaveBeenCalled()
  })
})
