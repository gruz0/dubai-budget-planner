import { describe, expect, it } from 'vitest'
import { calculateBudget } from './budget-calculator'
import { getChequeTasks, getLaterChequeDates, getLeaseEndTasks } from './important-tasks'
import { initialBudgetData } from './initial-budget-data'

const { rent, utilities } = initialBudgetData
const { upfront } = calculateBudget(initialBudgetData)

const leaseEndDates = (leaseEnd: string, services = utilities) =>
  Object.fromEntries(getLeaseEndTasks(services, upfront, leaseEnd).map(({ id, date }) => [id, date]))

describe('getLaterChequeDates', () => {
  const dates = (rentStartDate: string, numberOfCheques: number) =>
    getLaterChequeDates({ ...rent, rentStartDate, numberOfCheques })

  it('spreads the cheques over the year, without the first', () => {
    expect(dates('2027-01-15', 1)).toEqual([])
    expect(dates('2027-01-15', 4)).toEqual(['2027-04-15', '2027-07-15', '2027-10-15'])
    expect(dates('2027-01-15', 12)).toHaveLength(11)
  })

  it('stays in the right month after a start on the 31st', () => {
    expect(dates('2027-08-31', 6)).toEqual(['2027-10-31', '2027-12-31', '2028-02-29', '2028-04-30', '2028-06-30'])
  })
})

describe('getChequeTasks', () => {
  it('numbers the cheques from the second one', () => {
    const tasks = getChequeTasks({ ...rent, annualRent: 80000, numberOfCheques: 2 }, ['2027-07-01'])
    expect(tasks).toHaveLength(1)
    expect(tasks[0]).toMatchObject({ title: 'Rent Cheque 2 of 2', date: '2027-07-01', amount: { value: 40000 } })
  })

  it('has nothing to remind about without a rent', () => {
    expect(getChequeTasks({ ...rent, annualRent: 0 }, ['2027-07-01'])).toEqual([])
  })
})

describe('getLeaseEndTasks', () => {
  it('leaves the full 90 days of notice, also when three months are shorter', () => {
    expect(leaseEndDates('2029-05-01')).toMatchObject({
      'renewal-options': '2029-01-17',
      'lease-decision': '2029-01-31',
      'dewa-clearance': '2029-04-24',
      'moving-out': '2029-05-01',
    })
  })

  it('has a clearance only for the services in the budget', () => {
    expect(leaseEndDates('2028-01-01')).not.toHaveProperty('cooling-clearance')
    expect(leaseEndDates('2028-01-01')).not.toHaveProperty('gas-clearance')
    expect(
      leaseEndDates('2028-01-01', {
        ...utilities,
        districtCooling: { ...utilities.districtCooling, enabled: true },
        gas: { ...utilities.gas, enabled: true },
      }),
    ).toMatchObject({ 'cooling-clearance': '2027-12-18', 'gas-clearance': '2027-12-18' })
  })

  it('goes from the earliest to the latest', () => {
    const dates = Object.values(leaseEndDates('2028-01-01'))
    expect(dates).toEqual([...dates].sort())
  })
})
