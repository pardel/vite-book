import { expect, test, vi } from 'vitest'
import { PRINTED_FARES } from './printed-fares'
import { faresFrom } from './tickets'

const TODAY = [{ to: 'APL', price: 300 }]

test('falls back to the printed fares when the ticketing site is down', async () => {
  vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('fetch failed'))
  expect(await faresFrom('CRE')).toEqual(PRINTED_FARES.CRE)
})

test("shows today's fares from the ticketing site", async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json(TODAY))
  expect(await faresFrom('CRE')).toEqual(TODAY)
})

test('asks the ticketing site for the right station', async () => {
  const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json(TODAY))
  await faresFrom('SGR')
  expect(fetch).toHaveBeenCalledWith('https://tickets.northern-heights.example/api/fares?from=SGR')
})
