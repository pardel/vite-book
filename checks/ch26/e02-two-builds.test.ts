import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import { clean, exercise, signal } from '../support/rail'
import { app, fresh, viteCli, type Page } from '../support/station'

const dir = exercise('ch26/e02-two-builds')
const dist = join(dir, 'dist')
let build: { code: number | null; output: string }

beforeAll(() => {
  clean(dist)
  build = viteCli(dir, ['build'])
}, 60_000)
afterAll(() => clean(dist))

describe('26.2 Two builds', () => {
  test('`vite build` writes the client to dist/client', () => {
    signal(build.code === 0, `vite build failed:\n${build.output.slice(-1200)}`)
    signal(existsSync(join(dist, 'client/index.html')), 'there is no dist/client/index.html: set environments.client.build.outDir')
    const html = readFileSync(join(dist, 'client/index.html'), 'utf8')
    signal(/\/assets\/[\w-]+\.js/.test(html) && !html.includes('/src/entry-client.ts'), 'dist/client/index.html should load the built script from /assets/')
  })

  test('the same command writes the server entry to dist/server', () => {
    signal(
      existsSync(join(dist, 'server/entry-server.js')),
      `there is no dist/server/entry-server.js. vite build printed:\n${build.output.slice(-800)}\nGive the ssr environment an outDir and an input, and add builder: {} so that vite build builds every environment`,
    )
    signal(!existsSync(join(dist, 'index.html')), 'there is a dist/index.html as well as dist/client/index.html: the client build should go to dist/client only')
  })

  test('the station server renders pages from the build', async () => {
    const { renderProductionPage } = await fresh<{ renderProductionPage: (dist: string, url: string) => Promise<Page> }>(dir, 'server/prod.js')
    const home = await renderProductionPage(dist, '/')
    signal(home.status === 200, `renderProductionPage(dist, '/') returned status ${home.status}`)
    signal(app(home.html).includes('Departures from Larkspur Quay'), 'the production page has no board inside <main id="app">')
    signal(/\/assets\/[\w-]+\.js/.test(home.html), 'the production page should load the hashed script from /assets/: use dist/client/index.html as the template')
    signal(!home.html.includes('/@vite/client'), 'the production page has the dev server\'s client in it')
    const xyz = await renderProductionPage(dist, '/XYZ')
    expect(xyz.status, "the status for '/XYZ'").toBe(404)
  })
})
