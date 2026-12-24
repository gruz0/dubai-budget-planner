import { describe, expect, it } from 'vitest'
import { parseSavedBudget } from './budget-storage'
import { initialBudgetData } from './initial-budget-data'

describe('parseSavedBudget', () => {
  it('restores a saved budget', () => {
    const budgetData = { ...initialBudgetData, income: { ...initialBudgetData.income, monthlyAmount: 42000 } }
    const raw = JSON.stringify({ budgetData, openSections: ['rent', 'broker'], calculationTracked: true })

    expect(parseSavedBudget(raw)).toEqual({ budgetData, openSections: ['rent', 'broker'], calculationTracked: true })
  })

  it('ignores missing, corrupt, or unrelated values', () => {
    expect(parseSavedBudget(null)).toBeNull()
    expect(parseSavedBudget('{not json')).toBeNull()
    expect(parseSavedBudget('[]')).toBeNull()
    expect(parseSavedBudget('{"budgetData":"nope"}')).toBeNull()
  })

  it('fills in sections and fields missing from an older save', () => {
    const raw = JSON.stringify({ budgetData: { income: { monthlyAmount: 9000 }, rent: 'broken' } })
    const restored = parseSavedBudget(raw)

    expect(restored?.budgetData.income).toEqual({ ...initialBudgetData.income, monthlyAmount: 9000 })
    expect(restored?.budgetData.rent).toEqual(initialBudgetData.rent)
    expect(restored?.budgetData.utilities).toEqual(initialBudgetData.utilities)
    expect(restored?.openSections).toEqual(['income', 'rent'])
    expect(restored?.calculationTracked).toBe(false)
  })

  it('turns the housing fee on for a save made before it existed', () => {
    const { housingFee: _, ...rent } = initialBudgetData.rent
    const restored = parseSavedBudget(JSON.stringify({ budgetData: { ...initialBudgetData, rent } }))

    expect(restored?.budgetData.rent.housingFee).toBe(true)
  })

  it('moves a saved typing centre choice to the trustee centre', () => {
    const rent = { ...initialBudgetData.rent, annualRent: 90000, ejari: { type: 'offline' } }
    const restored = parseSavedBudget(JSON.stringify({ budgetData: { ...initialBudgetData, rent } }))

    expect(restored?.budgetData.rent.ejari.type).toBe('centres')
    expect(restored?.budgetData.rent.annualRent).toBe(90000)
  })

  it('keeps the total of a save with cooling on, made before the activation fee existed', () => {
    const { activationFee: _, ...cooling } = initialBudgetData.utilities.districtCooling
    const restore = (enabled: boolean) => {
      const utilities = { ...initialBudgetData.utilities, districtCooling: { ...cooling, enabled, deposit: 1500 } }
      return parseSavedBudget(JSON.stringify({ budgetData: { ...initialBudgetData, utilities } }))?.budgetData
    }

    expect(restore(true)?.utilities.districtCooling).toEqual({
      ...cooling,
      enabled: true,
      deposit: 1500,
      activationFee: 0,
    })
    expect(restore(false)?.utilities.districtCooling.activationFee).toBe(210)
  })

  it('keeps a saved activation fee', () => {
    const districtCooling = { ...initialBudgetData.utilities.districtCooling, enabled: true, activationFee: 350 }
    const budgetData = { ...initialBudgetData, utilities: { ...initialBudgetData.utilities, districtCooling } }

    expect(parseSavedBudget(JSON.stringify({ budgetData }))?.budgetData).toEqual(budgetData)
  })

  it('puts back the appliances an older starting point dropped, and keeps the total', () => {
    const items = initialBudgetData.appliances.items
      .filter(({ id }) => id === 'fridge' || id === 'tv')
      .map((item) => ({ ...item, enabled: item.id === 'fridge', price: 1700 }))
    const raw = JSON.stringify({ budgetData: { ...initialBudgetData, appliances: { items, totalAmount: 1700 } } })
    const restored = parseSavedBudget(raw)?.budgetData.appliances

    expect(restored?.items.map(({ id }) => id)).toEqual(initialBudgetData.appliances.items.map(({ id }) => id))
    expect(restored?.items.filter((item) => item.enabled).map(({ id }) => id)).toEqual(['fridge'])
    expect(restored?.items.find(({ id }) => id === 'tv')?.price).toBe(1700)
    expect(restored?.totalAmount).toBe(1700)
  })

  it('does not send the calculation event again for a budget unlocked by an older release', () => {
    const raw = JSON.stringify({ budgetData: initialBudgetData, hasUnlockedSections: true })

    expect(parseSavedBudget(raw)?.calculationTracked).toBe(true)
  })
})
