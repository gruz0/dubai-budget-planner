import { describe, expect, it } from 'vitest'
import { APPLIANCE_ESTIMATES, matchingEstimate, startingAppliances, switchOn, withTotal } from './appliances'

describe('appliance estimates', () => {
  it.each([
    ['furnished', 0],
    ['kitchen-laundry', 7150],
    ['whole-home', 18050],
  ])('%s adds up to AED %i', (id, total) => {
    const estimate = APPLIANCE_ESTIMATES.find((candidate) => candidate.id === id)
    if (!estimate) throw new Error(`No estimate ${id}`)
    const { items, totalAmount } = startingAppliances(estimate.applianceIds)

    expect(totalAmount).toBe(total)
    expect(matchingEstimate(items)).toBe(estimate)
  })

  it('keeps the prices the visitor changed', () => {
    const items = startingAppliances([]).items.map((item) => (item.id === 'fridge' ? { ...item, price: 4000 } : item))

    expect(switchOn(items, ['fridge', 'microwave']).totalAmount).toBe(4350)
  })

  it('matches an estimate by its items, not by the prices', () => {
    const { items } = startingAppliances(APPLIANCE_ESTIMATES[1].applianceIds)
    const repriced = withTotal(items.map((item) => ({ ...item, price: 1 }))).items

    expect(matchingEstimate(repriced)?.id).toBe('kitchen-laundry')
    expect(matchingEstimate(startingAppliances(['fridge']).items)).toBeUndefined()
  })
})
