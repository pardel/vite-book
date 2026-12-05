import { describe, expect, test } from 'vitest'
import { exercise, signal, withStationServer } from '../support/rail'

const dir = exercise('ch09/e01-deep-links')

describe('9.1 Deep links', () => {
  test('the front page is served', async () => {
    await withStationServer(dir, async ({ get }) => {
      const res = await get('/')
      expect(res.status, 'status of /').toBe(200)
    })
  })

  test('a link to /planner opens the app, not a 404', async () => {
    await withStationServer(dir, async ({ get }) => {
      for (const path of ['/planner', '/fares']) {
        const res = await get(path)
        expect(res.status, `status of ${path}`).toBe(200)
        expect(res.headers.get('content-type'), `content type of ${path}`).toMatch(/^text\/html/)
        signal((await res.text()).includes('type="module"'), `${path} should serve the app's index.html`)
      }
    })
  })

  test('the app page is never cached for long', async () => {
    await withStationServer(dir, async ({ get }) => {
      const res = await get('/planner')
      expect(res.headers.get('cache-control'), 'Cache-Control of /planner').toBe('no-cache')
    })
  })

  test('a missing script is still a 404, not a page of HTML', async () => {
    await withStationServer(dir, async ({ get }) => {
      const res = await get('/assets/index-missing.js')
      expect(res.status, 'status of a missing file under /assets/').toBe(404)
    })
  })
})
