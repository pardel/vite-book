import { expect, test } from 'vite-plus/test'
import { priceFor } from './price'

test('a single within one zone', () => {
  expect(priceFor('FPK', 'APL')).toBe(180)
})

test('a single across two zones', () => {
  expect(priceFor('FPK', 'CRE')).toBe(360)
})
