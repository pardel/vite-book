import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterAll, describe, expect, test } from 'vitest'
import { controlCopy, json, tail, vp } from '../support/control'
import { bundle } from '../support/network'
import { clean, exercise, signal } from '../support/rail'

const dir = exercise('ch24/e03-porter-shortcut')
const c = controlCopy(dir, 'shortcut')
afterAll(() => clean(c))

describe('24.3 The shortcut', () => {
  test("the site imports the fares library by its name, not from its folder", () => {
    const src = join(dir, 'apps/site/src')
    for (const file of readdirSync(src)) {
      const code = readFileSync(join(src, file), 'utf8')
      for (const [, path] of code.matchAll(/from\s+['"]([^'"]+)['"]/g)) {
        signal(!/(^|\/)packages\//.test(path) && !path.startsWith('../../'), `apps/site/src/${file} imports ${path}, reaching into another package's folder: import '@northern-heights/fares'`)
      }
    }
    const deps = json(dir, 'apps/site/package.json').dependencies ?? {}
    signal(String(deps['@northern-heights/fares']).startsWith('workspace:'), 'apps/site/package.json should depend on "@northern-heights/fares": "workspace:*"')
  })

  test('vp run ready passes on a fresh clone', () => {
    const run = vp(c, ['run', 'ready'])
    signal(run.code === 0, `vp run ready fails:\n${tail(run, 16)}`)
    signal(bundle(join(c, 'apps/site/dist')).includes('Crouch End'), "the site's bundle does not have the fares page in it")
  })

  test('the published library exports priceFor', async () => {
    const lib = await import(pathToFileURL(join(c, 'packages/fares/dist/index.mjs')).href)
    signal(typeof lib.priceFor === 'function', "@northern-heights/fares, as built and published, does not export priceFor: the other railways' sites cannot use it")
    expect(lib.priceFor('FPK', 'CRE'), 'a single from FPK to CRE').toBe(360)
  })
})
