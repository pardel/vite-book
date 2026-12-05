import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { resolveConfig } from 'vite'
import { describe, expect, test } from 'vitest'
import { exercise, signal, withDevServer } from '../support/rail'
import { onPort } from '../support/yard'

const dir = exercise('ch18/e01-feed-in-the-yard')

describe('18.1 A feed in the yard', () => {
  test('the dev server answers /api/departures/<CODE> from the fixtures', async () => {
    await withDevServer(dir, (server) =>
      onPort(server, async (get) => {
        const lkq = await get('/api/departures/FPK')
        signal(lkq.status === 200, `GET /api/departures/FPK answered ${lkq.status || 'nothing'}: add a middleware in configureServer`)
        signal(lkq.type.includes('application/json'), `GET /api/departures/FPK answered as ${lkq.type || 'no type'}, not application/json`)
        expect(JSON.parse(lkq.body), 'the departures for FPK').toEqual(JSON.parse(readFileSync(join(dir, 'fixtures/departures/FPK.json'), 'utf8')))
        const bbj = await get('/api/departures/APL')
        expect(JSON.parse(bbj.body || 'null'), 'the departures for APL').toEqual(JSON.parse(readFileSync(join(dir, 'fixtures/departures/APL.json'), 'utf8')))
      }),
    )
  })

  test('an unknown station is a 404, with a message', async () => {
    await withDevServer(dir, (server) =>
      onPort(server, async (get) => {
        const xyz = await get('/api/departures/XYZ')
        signal(xyz.status === 404, `GET /api/departures/XYZ answered ${xyz.status || 'nothing'}, not 404`)
        expect(JSON.parse(xyz.body || 'null'), 'the body of the 404').toEqual({ error: 'No such station: XYZ' })
      }),
    )
  })

  test('every other request still reaches Vite', async () => {
    await withDevServer(dir, (server) =>
      onPort(server, async (get) => {
        const main = await get('/src/main.ts')
        signal(main.status === 200 && main.body.includes('Departures from Finsbury Park'), `GET /src/main.ts answered ${main.status || 'nothing'}: the middleware must call next() for requests it does not handle`)
        const page = await get('/')
        signal(page.status === 200 && page.body.includes('/src/main.ts'), `GET / answered ${page.status || 'nothing'}`)
      }),
    )
  })

  test('the stand-in is not part of the build', async () => {
    const config = await resolveConfig({ root: dir, configFile: join(dir, 'vite.config.ts'), logLevel: 'silent' }, 'build')
    const names = config.plugins.map((p) => p.name)
    signal(names.includes('northern-heights:feed-stub') === false, "the feed stub is still in the plugins for vite build: give it apply: 'serve'")
  })
})
