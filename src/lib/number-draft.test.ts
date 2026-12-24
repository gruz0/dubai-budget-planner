import { describe, expect, it } from 'vitest'
import { readNumberDraft } from './number-draft'

const amount = { min: 0, max: Number.POSITIVE_INFINITY }

describe('readNumberDraft', () => {
  it('keeps a decimal intact at every keystroke', () => {
    for (const text of ['0', '0.0', '0.05']) {
      expect(readNumberDraft(text, amount)).toEqual({ text, value: Number(text) })
    }
  })

  it('keeps a typed zero', () => {
    expect(readNumberDraft('0', amount)).toEqual({ text: '0', value: 0 })
  })

  it('drops a leftover leading zero', () => {
    expect(readNumberDraft('05', amount)).toEqual({ text: '5', value: 5 })
  })

  it('shows the limit instead of a number outside it', () => {
    expect(readNumberDraft('-50000', amount)).toEqual({ text: '0', value: 0 })
    expect(readNumberDraft('150', { min: 0, max: 100 })).toEqual({ text: '100', value: 100 })
  })

  it('cuts the fraction off a whole number', () => {
    expect(readNumberDraft('2.9', { ...amount, integer: true })).toEqual({ text: '2', value: 2 })
  })

  it('counts an empty field as the lowest number allowed', () => {
    expect(readNumberDraft('', amount)).toEqual({ text: '', value: 0 })
    expect(readNumberDraft('', { min: 1, max: 20 })).toEqual({ text: '', value: 1 })
  })
})
