import { describe, expect, test } from 'vitest'
import { exercise, signal, withDevServer } from '../support/rail'
import { onPort } from '../support/yard'

const dir = exercise('ch18/e03-porter-no-next')

describe("18.3 PORTER's patch: the yard that stopped answering", () => {
  test('the page and its modules load', async () => {
    await withDevServer(dir, (server) =>
      onPort(server, async (get) => {
        for (const path of ['/', '/src/main.ts', '/@vite/client']) {
          const response = await get(path, 2000)
          signal(
            response.status === 200,
            response.status === 0
              ? `GET ${path} got no answer in 2 seconds: a middleware took the request and never answered it or passed it on`
              : `GET ${path} answered ${response.status}`,
          )
        }
      }),
    )
  })

  test('the feed stand-in still answers', async () => {
    await withDevServer(dir, (server) =>
      onPort(server, async (get) => {
        const lkq = await get('/api/departures/LKQ')
        expect(lkq.status, 'GET /api/departures/LKQ').toBe(200)
        expect(JSON.parse(lkq.body)[0].destination).toBe('Brackenbridge Junction')
        expect((await get('/api/departures/XYZ')).status, 'GET /api/departures/XYZ').toBe(404)
      }),
    )
  })
})
