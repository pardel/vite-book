import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, test } from 'vitest'
import { clean, exercise, signal } from '../support/rail'
import { fresh, viteCli } from '../support/station'

const dir = exercise('ch27/e02-edge-gauge')
const dist = join(dir, 'dist')
let build: { code: number | null; output: string }

beforeAll(() => {
  clean(dist)
  build = viteCli(dir, ['build'])
}, 60_000)
afterAll(() => clean(dist))

describe('27.2 An edge gauge', () => {
  test('`vite build` builds three environments', () => {
    signal(build.code === 0, `vite build failed:\n${build.output.slice(-1200)}`)
    signal(/building edge environment/.test(build.output), `vite build did not build an environment called edge. It printed:\n${build.output.slice(-800)}`)
    signal(existsSync(join(dist, 'edge/entry-edge.js')), 'there is no dist/edge/entry-edge.js: give the edge environment an outDir and an input')
  })

  test('the edge function is one file, with no imports', () => {
    const code = readFileSync(join(dist, 'edge/entry-edge.js'), 'utf8')
    const imports = code.match(/^\s*import\s.*$|\brequire\(/gm) ?? []
    signal(imports.length === 0, `dist/edge/entry-edge.js still imports from outside itself: ${imports[0]?.trim()}. There is no node_modules at the edge: set resolve.noExternal to true for that environment`)
  })

  test('the edge function answers requests, and says where it ran', async () => {
    const edge = await fresh<{ default: { fetch(r: Request): Promise<Response> } }>(dir, 'dist/edge/entry-edge.js')
    const response = await edge.default.fetch(new Request('https://northern-heights.example/APL'))
    const html = await response.text()
    signal(response.status === 200 && html.includes('Departures from Alexandra Palace'), 'the edge function did not answer /APL with the board')
    signal(html.includes('by the edge server'), `the edge function says "${html.match(/by the \w+ server/)?.[0] ?? html.slice(-60)}": define __RUNTIME__ as "edge" in that environment`)
  })

  test('the station server build still leaves packages to node_modules', () => {
    const code = readFileSync(join(dist, 'server/entry-server.js'), 'utf8')
    signal(!/millisecondsInWeek/.test(code), 'dist/server/entry-server.js now has date-fns bundled into it: noExternal belongs to the edge environment only')
    const edge = readFileSync(join(dist, 'edge/entry-edge.js'), 'utf8')
    signal(/millisecondsInWeek|function format/.test(edge), 'the edge function should have date-fns inside it')
  })
})
