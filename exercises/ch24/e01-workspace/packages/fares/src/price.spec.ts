import { expect, test } from 'vite-plus/test'
import { priceFor } from './price'

test('a single within one zone', () => {
  expect(priceFor('LKQ', 'BBJ')).toBe(180)
})

test('a single across two zones', () => {
  expect(priceFor('LKQ', 'GWC')).toBe(360)
})
