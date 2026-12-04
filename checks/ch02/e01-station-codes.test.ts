import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, servedCode, signal, source } from '../support/rail'

const dir = exercise('ch02/e01-station-codes')

describe('2.1 Station codes', () => {
  test("the dev server turns '@stations/codes' into a URL the browser can fetch", async () => {
    let code = ''
    try {
      code = await servedCode(dir, '/src/main.ts')
    } catch (error) {
      expect.fail(`The dev server could not serve src/main.ts:\n${String(error).split('\n')[0]}`)
    }
    signal(code.includes('"/src/stations/codes.ts"'), "src/main.ts should import '/src/stations/codes.ts' once the dev server has resolved the alias")
  })

  test('the build resolves the alias too', async () => {
    const out = await buildExercise(dir)
    expect(out.error?.split('\n').slice(0, 4).join('\n'), 'the build should succeed').toBeUndefined()
    signal(out.js().includes('Brackenbridge Junction'), 'the station codes should be in the bundle')
  })

  test('main.ts still uses the alias', () => {
    const main = source(dir, 'src/main.ts')
    signal(/from ['"]@stations\/codes['"]/.test(main), "keep the import '@stations/codes' in src/main.ts: the job is to make Vite understand it")
  })
})
