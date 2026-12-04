import { describe, expect, test } from 'vitest'
import { exercise, signal, withDevServer } from '../support/rail'
import { onPort } from '../support/yard'

const dir = exercise('ch20/timetable-site')

describe('20.5 The stand-in feed', () => {
  test('a station with a fixture gets its departures', async () => {
    await withDevServer(dir, (server) =>
      onPort(server, async (get) => {
        const lkq = await get('/api/departures/LKQ')
        signal(lkq.status === 200 && lkq.type.includes('application/json'), `GET /api/departures/LKQ answered ${lkq.status || 'nothing'} ${lkq.type}`)
        expect(JSON.parse(lkq.body)[0].to).toBe('Brackenbridge Junction')
      }),
    )
  })

  test('a station without one is a 404, as the real feed answers', async () => {
    await withDevServer(dir, (server) =>
      onPort(server, async (get) => {
        const smh = await get('/api/departures/SMH')
        signal(
          smh.status === 404,
          `GET /api/departures/SMH answered ${smh.status || 'nothing'}${smh.type ? `, ${smh.type}` : ''}, not 404: next() hands it to Vite, which answers unknown paths with index.html`,
        )
        signal(smh.type.includes('application/json'), `the 404 should be JSON, as the feed's are, not ${smh.type || 'nothing'}`)
      }),
    )
  })

  test('every other request still reaches Vite', async () => {
    await withDevServer(dir, (server) =>
      onPort(server, async (get) => {
        const page = await get('/', 2000)
        signal(page.status === 200 && page.body.includes('/src/main.ts'), `GET / answered ${page.status || 'nothing'}`)
        const main = await get('/src/main.ts', 2000)
        signal(main.status === 200, `GET /src/main.ts answered ${main.status || 'nothing'}`)
      }),
    )
  })
})
