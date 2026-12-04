import { describe, expect, it } from 'vitest'
import { refund } from '../refunds'

describe('refund', () => {
  it('refunds an unused single, less the £1 fee', () => {
    expect(refund({ price: 444, type: 'single', used: false })).toBe(344)
  })

  it('refunds half of a part-used return, less the fee', () => {
    expect(refund({ price: 800, type: 'return', used: true })).toBe(300)
  })

  it('refunds nothing for a used single', () => {
    expect(refund({ price: 444, type: 'single', used: true })).toBe(0)
  })

  it('never refunds less than nothing', () => {
    expect(refund({ price: 150, type: 'return', used: true })).toBe(0)
  })
})
