import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, describe, test } from 'vitest'
import { controlCopy, json, tail, vp } from '../support/control'
import { bundle, order } from '../support/network'
import { clean, exercise, signal } from '../support/rail'

const dir = exercise('ch24/e01-workspace')
const c = controlCopy(dir, 'workspace')
afterAll(() => clean(c))

describe('24.1 The network', () => {
  test('the folder is a workspace of apps/* and packages/*', () => {
    const file = join(dir, 'pnpm-workspace.yaml')
    signal(existsSync(file), 'there is no pnpm-workspace.yaml at the root of the exercise, so Vite+ sees one package, not three')
    const yaml = readFileSync(file, 'utf8')
    signal(/apps\/\*/.test(yaml) && /packages\/\*/.test(yaml), 'pnpm-workspace.yaml should list apps/* and packages/* under packages:')
  })

  test('the site depends on the fares library, from the workspace', () => {
    const deps = json(dir, 'apps/site/package.json').dependencies ?? {}
    signal('@northern-heights/fares' in deps, "apps/site/package.json does not list @northern-heights/fares in dependencies, so nothing knows the site needs it")
    signal(
      String(deps['@northern-heights/fares']).startsWith('workspace:'),
      `the site asks for @northern-heights/fares ${deps['@northern-heights/fares']}, which a package manager would look for on npm: "workspace:*" means the copy in this repository`,
    )
  })

  test('vp run -r build builds the library first, then the site', () => {
    const run = vp(c, ['run', '-r', 'build'])
    signal(run.code === 0, `vp run -r build failed:\n${tail(run, 16)}`)
    const ran = order(run.output)
    signal(
      ran.indexOf('packages/fares') !== -1 && ran.indexOf('packages/fares') < ran.indexOf('apps/site'),
      `vp run -r build ran ${ran.join(', then ')}: the library must be built before the site that uses it`,
    )
    signal(bundle(join(c, 'apps/site/dist')).includes('Crouch End'), "the site's bundle does not have the fares page in it")
  })
})
