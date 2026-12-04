import { describe, expect, test } from 'vitest'
import { buildExercise, exercise, signal, withDevServer } from '../support/rail'

const dir = exercise('ch27/e01-one-module-two-answers')

describe('27.1 One module, two answers', () => {
  test('on the server, departures() reads the feed', async () => {
    await withDevServer(dir, async (server) => {
      const feed = await server.environments.ssr.runner.import('virtual:feed')
      let trains
      try {
        trains = await feed.departures('LKQ')
      } catch (error) {
        signal(false, `departures('LKQ') failed in the ssr environment: ${error instanceof Error ? error.message : error}`)
      }
      expect(trains, "departures('LKQ') on the server").toEqual([
        { time: '07:15', to: 'Brackenbridge Junction', expected: '07:22' },
        { time: '08:45', to: 'Saltmarsh Halt', expected: '08:45' },
      ])
      const { render } = await server.environments.ssr.runner.import('/src/entry-server.ts')
      signal((await render()).includes('07:15 to Brackenbridge Junction'), 'the server-rendered board has no departures')
    })
  })

  test('in the browser, departures() asks the station server', async () => {
    await withDevServer(dir, async (server) => {
      const result = await server.environments.client.transformRequest('virtual:feed')
      const code = result?.code ?? ''
      signal(code.includes('/api/departures/'), "the client's virtual:feed does not fetch /api/departures/<CODE>")
      signal(!/node:fs|readFile/.test(code), "the client's virtual:feed mentions node:fs or readFile: the browser has no file system. Check this.environment.config.consumer in load")
    })
  })

  test('the client build has nothing from the server in it', async () => {
    const out = await buildExercise(dir)
    expect(out.error).toBeUndefined()
    const warned = out.warnings.find((w) => /externalized for browser compatibility/.test(w))
    signal(!warned, `the client build warns: ${warned}`)
    signal(!out.js().includes('fixtures'), 'the client build contains the path to the fixtures folder')
  })
})
