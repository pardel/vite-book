import { cpSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'
import { buildExercise, clean, exercise, REPO, signal, withDevServer } from '../support/rail'

const dir = exercise('ch27/e03-porter-fares')

describe('27.3 The fare table', () => {
  test('nothing from fares.server.ts is in the browser build', async () => {
    const out = await buildExercise(dir)
    signal(!out.error, `the build failed: ${out.error}`)
    signal(!out.js().includes('LARK-STAFF'), 'the staff discount codes are in the JavaScript every visitor downloads')
    const warned = out.warnings.find((w) => /externalized for browser compatibility/.test(w))
    signal(!warned, `the build warns: ${warned}`)
  })

  test('the ticket page gets its fares from the station server', async () => {
    await withDevServer(dir, async (server) => {
      const main = (await server.environments.client.transformRequest('/src/main.ts'))?.code ?? ''
      signal(main.includes('/api/fares'), "src/main.ts does not fetch /api/fares, the station server's fare table")
    })
  })

  test('the server can still use fares.server.ts', async () => {
    await withDevServer(dir, async (server) => {
      const fares = await server.environments.ssr.runner.import('/src/fares.server.ts')
      expect(fares.priceFor('FPK-APL', 'single'), 'a single from FPK to APL, on the server').toBe(4.2)
    })
  })

  test('browser code that imports a .server.ts module fails the build', async () => {
    // Inside the course folder, so that the copy finds Vite in node_modules.
    const runs = join(REPO, '.signal', 'runs')
    mkdirSync(runs, { recursive: true })
    const copy = mkdtempSync(join(runs, 'fares-'))
    try {
      cpSync(dir, copy, { recursive: true, filter: (src) => !/node_modules|dist/.test(src.slice(dir.length)) })
      writeFileSync(join(copy, 'src/offers.ts'), "import { STAFF_CODES } from './fares.server'\nconsole.log(STAFF_CODES.length)\n")
      writeFileSync(join(copy, 'src/main.ts'), "import './offers'\n")
      const out = await buildExercise(copy)
      signal(out.error, 'a browser module that imports ./fares.server still builds: make plugins/server-only.ts fail the client build')
      signal(/server-only|server only/i.test(out.error!), `the build failed, but the message does not say why: ${out.error!.slice(0, 300)}`)
      signal(out.error!.includes('offers.ts'), `the message should name the module that imported it (src/offers.ts): ${out.error!.slice(0, 300)}`)
    } finally {
      clean(copy)
    }
  })
})
