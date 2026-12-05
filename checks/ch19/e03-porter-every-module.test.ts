import { describe, expect, test } from 'vitest'
import { countHooks } from '../support/engine'
import { exercise, signal } from '../support/rail'

const dir = exercise('ch19/e03-porter-every-module')

describe("19.3 PORTER's patch: the edition stamp", () => {
  test('the edition is stamped into the page', async () => {
    const { result } = await countHooks(dir, 'northern-heights:edition-stamp')
    signal(!result.error, `vite build failed: ${result.error}`)
    signal(result.js().includes('Timetable edition 2027.1'), 'the footer does not say "Timetable edition 2027.1"')
    signal(!result.js().includes('__EDITION__'), '__EDITION__ is still in the built page')
  })

  test('the plugin only reads the modules that mention __EDITION__', async () => {
    const { calls, filtered } = await countHooks(dir, 'northern-heights:edition-stamp')
    signal(filtered.transform === true, `the transform hook has no filter, so it was called for ${calls.transform.length} modules`)
    const files = [...new Set(calls.transform.map((id) => id.replace(/^.*\/src\//, 'src/')))].sort()
    expect(files, 'the modules the edition stamp parsed').toEqual(['src/footer.ts', 'src/main.ts'])
  })
})
