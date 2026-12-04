import { describe, expect, test } from 'vitest'
import { exercise, signal, withStationServer } from '../support/rail'

const dir = exercise('ch09/e03-porter-cache')
const YEAR = /max-age=31536000/

describe("9.3 PORTER's patch: the cache", () => {
  test('index.html is checked with the server on every visit', async () => {
    await withStationServer(dir, async ({ get }) => {
      for (const path of ['/', '/index.html', '/planner']) {
        const cache = (await get(path)).headers.get('cache-control') ?? ''
        signal(!YEAR.test(cache) && !/immutable/.test(cache), `${path} is cached for a year (${cache}): visitors would never see a new version`)
      }
    })
  })

  test('files from public/ are not treated as unchanging', async () => {
    await withStationServer(dir, async ({ get }) => {
      const res = await get('/timetable.pdf')
      expect(res.status, 'status of /timetable.pdf').toBe(200)
      const cache = res.headers.get('cache-control') ?? ''
      signal(!/immutable/.test(cache) && !YEAR.test(cache), `/timetable.pdf has no hash in its name, but is cached as if it could never change (${cache})`)
    })
  })

  test('hashed files under /assets/ are still cached for a year', async () => {
    await withStationServer(dir, async ({ get, build }) => {
      const [script] = build.names(/^assets\/.+\.js$/)
      const cache = (await get(`/${script}`)).headers.get('cache-control') ?? ''
      signal(YEAR.test(cache) && /immutable/.test(cache), `/${script} should be cached for a year, as immutable (${cache})`)
    })
  })
})
