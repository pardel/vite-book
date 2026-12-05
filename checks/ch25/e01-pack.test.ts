import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, describe, test } from 'vitest'
import { controlCopy, json, tail, vp } from '../support/control'
import { clean, exercise, signal } from '../support/rail'
import { missingFiles, useLibrary } from '../support/stock'

const dir = exercise('ch25/e01-pack')
const c = controlCopy(dir, 'pack')
afterAll(() => clean(c))

describe('25.1 Rolling stock', () => {
  test('vp pack builds the library for import and for require()', () => {
    const run = vp(c, ['pack'])
    signal(run.code === 0, `vp pack failed:\n${tail(run)}`)
    signal(existsSync(join(c, 'dist/index.mjs')), 'vp pack did not write dist/index.mjs, the ES module')
    signal(existsSync(join(c, 'dist/index.cjs')), "vp pack did not write dist/index.cjs: Edgware's require() needs CommonJS")
  })

  test('the library has type declarations for both', () => {
    signal(existsSync(join(c, 'dist/index.d.mts')), 'there is no dist/index.d.mts: TypeScript users who import the library get no types')
    signal(existsSync(join(c, 'dist/index.d.cts')), 'there is no dist/index.d.cts: TypeScript users who require() the library get no types')
  })

  test("package.json's exports map matches what was built", () => {
    const exports = json(c, 'package.json').exports
    signal(exports, 'after vp pack, package.json has no exports map, so users cannot import the package by its name')
    const missing = missingFiles(c)
    signal(missing.length === 0, `package.json points at files the build did not write: ${missing.join(', ')}`)
  })

  test('another project can import it, and require() it', () => {
    const imported = useLibrary(c, "import { priceFor } from '@northern-heights/fares'\nconsole.log(priceFor('FPK', 'CRE'))\n", 'import')
    signal(imported.code === 0 && imported.output === '360', `import { priceFor } from '@northern-heights/fares' failed:\n${imported.output}`)
    const required = useLibrary(c, "const { priceFor } = require('@northern-heights/fares')\nconsole.log(priceFor('FPK', 'CRE'))\n", 'require')
    signal(required.code === 0 && required.output === '360', `require('@northern-heights/fares') failed:\n${required.output}`)
  })
})
