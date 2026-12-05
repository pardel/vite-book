import { afterAll, describe, test } from 'vitest'
import { controlCopy, tail, vp } from '../support/control'
import { clean, exercise, signal, source, withoutComments } from '../support/rail'
import { missingFiles, useLibrary } from '../support/stock'

const dir = exercise('ch25/e03-porter-exports')
const c = controlCopy(dir, 'exports')
afterAll(() => clean(c))

describe('25.3 Fares 2.1.0', () => {
  test('vp pack checks the package as it would be published', () => {
    const config = withoutComments(source(dir, 'vite.config.ts'))
    signal(/publint\s*:\s*true/.test(config), 'the pack block should have publint: true, so that a package.json that points at missing files fails the build')
  })

  test('every file package.json names is built', () => {
    const run = vp(c, ['pack'])
    signal(run.code === 0, `vp pack failed:\n${tail(run)}`)
    const missing = missingFiles(c)
    signal(missing.length === 0, `package.json points at files the build never writes: ${missing.join(', ')}`)
  })

  test('Edgware can import it and require() it', () => {
    const imported = useLibrary(c, "import { priceFor } from '@northern-heights/fares'\nconsole.log(priceFor('FPK', 'CRE'))\n", 'import')
    signal(imported.code === 0 && imported.output === '360', `import { priceFor } from '@northern-heights/fares' failed:\n${imported.output}`)
    const required = useLibrary(c, "const { priceFor } = require('@northern-heights/fares')\nconsole.log(priceFor('FPK', 'CRE'))\n", 'require')
    signal(required.code === 0 && required.output === '360', `require('@northern-heights/fares') failed:\n${required.output}`)
  })
})
